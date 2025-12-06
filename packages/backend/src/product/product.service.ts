import { Injectable, ConflictException } from '@nestjs/common';
import { CreateProductDto, UpdateProductDto } from '@mnm/types';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, ProductionType as PrismaProductionType, ProductStatus as PrismaProductStatus } from '@prisma/client';
import { writeFile } from 'fs/promises';
import { join } from 'path';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly productInclude = {
    category: true,
    addonGroups: { include: { addons: true } },
    promotions: {
      where: {
        isActive: true,
        requiresCode: false,
        AND: [
          { OR: [{ startDate: null }, { startDate: { lte: new Date() } }] },
          { OR: [{ endDate: null }, { endDate: { gte: new Date() } }] },
        ],
      },
    },
    components: {
      include: {
        stockPortion: {
          include: {
            stockItem: true,
          },
        },
      },
    },
  };

  async findAvailableForMenu() {
    const now = new Date();
    const currentDay = now.getDay();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const availableProductsFilter: Prisma.ProductWhereInput = {
      status: { not: 'PAUSED' },
      availableDays: { has: currentDay },
    };

    const activePromotionsFilter: Prisma.PromotionWhereInput = {
      isActive: true,
      requiresCode: false,
      AND: [
        { OR: [{ startDate: null }, { startDate: { lte: now } }] },
        { OR: [{ endDate: null }, { endDate: { gte: now } }] },
      ],
    };

    const newProducts = await this.prisma.product.findMany({
      where: {
        ...availableProductsFilter,
        markedAsNewAt: {
          gte: sevenDaysAgo,
        },
      },
      include: { promotions: { where: activePromotionsFilter } },
      orderBy: { markedAsNewAt: 'desc' },
    });

    const featuredProducts = await this.prisma.product.findMany({
      where: { ...availableProductsFilter, promotions: { some: { ...activePromotionsFilter, isFeatured: true } } },
      include: { promotions: { where: activePromotionsFilter } },
      orderBy: { name: 'asc' },
    });

    const regularCategories = await this.prisma.category.findMany({
      where: { products: { some: availableProductsFilter } },
      include: { products: { where: availableProductsFilter, include: { promotions: { where: activePromotionsFilter } }, orderBy: { name: 'asc' }}},
      orderBy: { position: 'asc' },
    });

    let finalCategories = [...regularCategories];

    if (newProducts.length > 0) {
      const newProductsCategory = { id: 'new-products', name: 'Produto Novo!', position: -2, products: newProducts };
      finalCategories.unshift(newProductsCategory);
    }

    if (featuredProducts.length > 0) {
      const featuredCategory = { id: 'featured-promotions', name: 'Destaques!', position: -1, products: featuredProducts };
      finalCategories.unshift(featuredCategory);
    }
    
    return finalCategories;
  }

  async saveImage(file: Express.Multer.File, folder: 'products' | 'addons') {
    const uploadPath = join(process.cwd(), '..', '..', 'public', 'uploads', folder);
    const uniqueFileName = `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`;
    const filePath = join(uploadPath, uniqueFileName);
    await writeFile(filePath, file.buffer);
    const imageUrl = `${process.env.API_BASE_URL}/uploads/${folder}/${uniqueFileName}`;
    return { imageUrl };
  }

  async updateProductImage(id: string, imageUrl: string) {
    return this.prisma.product.update({ where: { id }, data: { imageUrl } });
  }

  create(createProductDto: CreateProductDto) {
    const { categoryId, addonGroups, components, ...productData } = createProductDto;

    return this.prisma.product.create({
      data: {
        ...productData,
        category: { connect: { id: categoryId } },
        addonGroups: { create: addonGroups?.map((group) => ({ ...group, addons: { create: group.addons } }))},
        components: {
          create: components?.map((comp) => ({
            stockPortion: { connect: { id: comp.stockPortionId } },
          })),
        },
      },
    });
  }

  findAll() {
    return this.prisma.product.findMany({ include: this.productInclude });
  }

  findOne(id: string) {
    return this.prisma.product.findUnique({ where: { id }, include: this.productInclude });
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const { categoryId, status, productionType, addonGroups, components, ...productData } = updateProductDto;

    return this.prisma.$transaction(async (tx) => {
      const dataToUpdate: Prisma.ProductUpdateInput = { ...productData };
      if (categoryId) dataToUpdate.category = { connect: { id: categoryId } };
      if (status) dataToUpdate.status = status as PrismaProductStatus;
      if (productionType) dataToUpdate.productionType = productionType as PrismaProductionType;

      if (components) {
        await tx.productComponent.deleteMany({ where: { productId: id } });
        dataToUpdate.components = {
          create: components.map((comp) => ({
            stockPortion: { connect: { id: comp.stockPortionId } },
          })),
        };
      }

      await tx.product.update({ where: { id }, data: dataToUpdate });

      if (addonGroups) {
        const existingGroups = await tx.addonGroup.findMany({ where: { productId: id } });
        const incomingGroupIds = addonGroups.map((g) => g.id).filter(Boolean);

        const groupsToDelete = existingGroups.filter((eg) => !incomingGroupIds.includes(eg.id));
        if (groupsToDelete.length > 0) {
          await tx.addonGroup.deleteMany({ where: { id: { in: groupsToDelete.map((g) => g.id) } } });
        }

        for (const group of addonGroups) {
          const { addons, ...groupData } = group;
          const upsertedGroup = await tx.addonGroup.upsert({
            where: { id: group.id || '' },
            update: groupData,
            create: { ...groupData, product: { connect: { id } } },
          });

          if (addons) {
            const existingAddons = await tx.addon.findMany({ where: { addonGroupId: upsertedGroup.id } });
            const incomingAddonIds = addons.map((a) => a.id).filter(Boolean);
            const addonsToDelete = existingAddons.filter((ea) => !incomingAddonIds.includes(ea.id));
            if (addonsToDelete.length > 0) {
              await tx.addon.deleteMany({ where: { id: { in: addonsToDelete.map((a) => a.id) } } });
            }

            for (const addon of addons) {
              const { id: addonId, ...addonData } = addon;
              await tx.addon.upsert({
                where: { id: addonId || '' },
                update: addonData,
                create: { ...addonData, addonGroup: { connect: { id: upsertedGroup.id } } },
              });
            }
          }
        }
      }

      return tx.product.findUnique({ where: { id }, include: this.productInclude });
    });
  }

  async remove(id: string) {
    const orderItemCount = await this.prisma.orderItem.count({ where: { productId: id } });
    if (orderItemCount > 0) {
      throw new ConflictException('Este produto não pode ser excluído pois está associado a um ou mais pedidos.');
    }
    return this.prisma.product.delete({ where: { id } });
  }
}