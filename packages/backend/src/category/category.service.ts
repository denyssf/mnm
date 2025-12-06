import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ReorderCategoriesDto } from './dto/reorder-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const maxPositionResult = await this.prisma.category.aggregate({
      _max: {
        position: true,
      },
    });
    const nextPosition = (maxPositionResult._max.position ?? -1) + 1;

    return this.prisma.category.create({
      data: {
        ...createCategoryDto,
        position: nextPosition,
      },
    });
  }

  findAll() {
    return this.prisma.category.findMany({
      orderBy: {
        position: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Categoria com ID ${id} não encontrada.`);
    }

    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);
    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    const productCount = await this.prisma.product.count({
      where: {
        categoryId: id,
      },
    });

    if (productCount > 0) {
      throw new ConflictException(
        'Esta categoria não pode ser excluída pois está associada a um ou mais produtos.',
      );
    }

    return this.prisma.category.delete({
      where: { id },
    });
  }

  async reorder({ categoryIds }: ReorderCategoriesDto) {
    const updatePromises = categoryIds.map((id, index) =>
      this.prisma.category.update({
        where: { id },
        data: { position: index },
      }),
    );

    await this.prisma.$transaction(updatePromises);

    return { message: 'Ordem das categorias atualizada com sucesso.' };
  }
}