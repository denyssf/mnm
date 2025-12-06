import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreatePromotionDto, UpdatePromotionDto, ApplyPromoCodeDto } from '@mnm/types';
import { PrismaService } from '../prisma/prisma.service';
import { DiscountType } from '@prisma/client';

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPromotionDto: CreatePromotionDto) {
    const { productIds, ...promotionData } = createPromotionDto;
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    if (products.length !== productIds.length) {
      throw new NotFoundException('Um ou mais IDs de produtos não foram encontrados.');
    }
    return this.prisma.promotion.create({
      data: {
        ...promotionData,
        products: {
          connect: productIds.map((id) => ({ id })),
        },
      },
    });
  }

  findAll() {
    return this.prisma.promotion.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const promotion = await this.prisma.promotion.findUnique({
      where: { id },
      include: {
        products: {
          select: { id: true, name: true },
        },
      },
    });
    if (!promotion) {
      throw new NotFoundException(`Promoção com ID ${id} não encontrada.`);
    }
    return promotion;
  }

  // --- NOVO MÉTODO ADICIONADO AQUI ---
  async findByCode(promoCode: string) {
    const now = new Date();
    const promotion = await this.prisma.promotion.findFirst({
      where: {
        promoCode: {
          equals: promoCode,
          mode: 'insensitive', // Garante que 'CUPOM' e 'cupom' sejam iguais
        },
        isActive: true,
        requiresCode: true,
        AND: [
          { OR: [{ startDate: null }, { startDate: { lte: now } }] },
          { OR: [{ endDate: null }, { endDate: { gte: now } }] },
          { OR: [{ usageLimit: null }, { usageCount: { lt: this.prisma.promotion.fields.usageLimit } }] },
        ],
      },
      include: {
        products: {
          select: { id: true }, // Inclui os IDs dos produtos para o cálculo no frontend
        },
      },
    });

    if (!promotion) {
      throw new NotFoundException('Cupom inválido ou expirado.');
    }
    return promotion;
  }
  // --- FIM DO NOVO MÉTODO ---

  async update(id: string, updatePromotionDto: UpdatePromotionDto) {
    const { productIds, ...promotionData } = updatePromotionDto;
    const dataToUpdate: any = { ...promotionData };
    if (productIds) {
      dataToUpdate.products = {
        set: productIds.map((id) => ({ id })),
      };
    }
    return this.prisma.promotion.update({
      where: { id },
      data: dataToUpdate,
    });
  }

  async remove(id: string) {
    return this.prisma.promotion.delete({
      where: { id },
    });
  }

  async toggleActiveState(id: string) {
    const promotion = await this.prisma.promotion.findUnique({
      where: { id },
    });
    if (!promotion) {
      throw new NotFoundException(`Promoção com ID ${id} não encontrada.`);
    }
    return this.prisma.promotion.update({
      where: { id },
      data: { isActive: !promotion.isActive },
    });
  }
}