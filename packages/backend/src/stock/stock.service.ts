import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateStockItemDto, UpdateStockItemDto, FindAllStockDto, StockEntryDto, StockExitDto, StockUnit, WeightUnit } from '@mnm/types';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class StockService {
  constructor(private readonly prisma: PrismaService) {}

  create(createStockItemDto: CreateStockItemDto) {
    const { portions, ...stockData } = createStockItemDto;
    return this.prisma.stockItem.create({
      data: {
        ...stockData,
        portions: {
          create: portions?.map(p => ({
            name: p.name,
            quantity: p.quantity,
            unit: p.unit,
          })),
        },
      },
    });
  }

  findAll(query: FindAllStockDto) {
    const { name, orderBy, expiryDateStart, expiryDateEnd } = query;
    const where: Prisma.StockItemWhereInput = {};
    if (name) {
      where.name = { contains: name, mode: 'insensitive' };
    }
    if (expiryDateStart || expiryDateEnd) {
        where.expiryDate = {};
        if (expiryDateStart) where.expiryDate.gte = expiryDateStart;
        if (expiryDateEnd) where.expiryDate.lte = expiryDateEnd;
    }

    const orderByClause: Prisma.StockItemOrderByWithRelationInput = {};
    if (orderBy === 'quantity_asc') orderByClause.quantity = 'asc';
    if (orderBy === 'quantity_desc') orderByClause.quantity = 'desc';
    if (orderBy === 'totalValue_asc') orderByClause.totalValue = 'asc';
    if (orderBy === 'totalValue_desc') orderByClause.totalValue = 'desc';
    
    if (Object.keys(orderByClause).length === 0) {
        orderByClause.name = 'asc';
    }

    return this.prisma.stockItem.findMany({ 
      where, 
      include: { supplier: true, portions: true }, 
      orderBy: orderByClause 
    });
  }

  findOne(id: string) {
    return this.prisma.stockItem.findUniqueOrThrow({ 
      where: { id }, 
      include: { supplier: true, portions: true } 
    });
  }

  findAllPortions() {
    return this.prisma.stockPortion.findMany({
      include: {
        stockItem: {
          select: {
            name: true,
          },
        },
      },
    });
  }

  async update(id: string, updateStockItemDto: UpdateStockItemDto) {
    const { portions, ...stockData } = updateStockItemDto;

    return this.prisma.$transaction(async (tx) => {
      if (portions) {
        const existingPortions = await tx.stockPortion.findMany({
          where: { stockItemId: id },
          select: { id: true },
        });
        const existingPortionIds = existingPortions.map(p => p.id);
        const incomingPortionIds = portions.map(p => p.id).filter(Boolean);

        const portionsToDelete = existingPortionIds.filter(
          (existingId) => !incomingPortionIds.includes(existingId)
        );

        if (portionsToDelete.length > 0) {
          await tx.stockPortion.deleteMany({
            where: { id: { in: portionsToDelete } },
          });
        }

        for (const portionData of portions) {
          await tx.stockPortion.upsert({
            where: { id: portionData.id || '' },
            update: {
              name: portionData.name,
              quantity: portionData.quantity,
              unit: portionData.unit,
            },
            create: {
              ...portionData,
              stockItemId: id,
            },
          });
        }
      }
      
      return tx.stockItem.update({ where: { id }, data: stockData, include: { portions: true } });
    });
  }

  async remove(id: string) {
    const productComponentCount = await this.prisma.productComponent.count({
        where: { stockPortion: { stockItemId: id } }
    });

    if (productComponentCount > 0) {
        throw new BadRequestException("Este item não pode ser excluído pois uma ou mais de suas porções estão sendo usadas em produtos.");
    }

    return this.prisma.stockItem.delete({ where: { id } });
  }

  private convertToBaseUnit(quantity: number, unit: StockUnit | WeightUnit, baseUnit: StockUnit | WeightUnit): number {
    if (unit === baseUnit) return quantity;
    if ((unit === 'G' && baseUnit === 'KG') || (unit === 'ML' && baseUnit === 'L')) return quantity / 1000;
    if ((unit === 'KG' && baseUnit === 'G') || (unit === 'L' && baseUnit === 'ML')) return quantity * 1000;
    // Adicione outras conversões se necessário, ex: MG para G
    if (unit === 'MG' && baseUnit === 'G') return quantity / 1000;
    if (unit === 'G' && baseUnit === 'MG') return quantity * 1000;
    throw new BadRequestException(`Conversão de unidade de ${unit} para ${baseUnit} não é suportada.`);
  }

  async addStock(id: string, stockEntryDto: StockEntryDto) {
    const { quantity, unit, entryValue, supplierId, password } = stockEntryDto;
    if (password !== process.env.ADMIN_PASSWORD) {
      throw new UnauthorizedException('Senha de administrador inválida.');
    }
    const item = await this.prisma.stockItem.findUniqueOrThrow({ where: { id } });
    const quantityInBaseUnit = this.convertToBaseUnit(quantity, unit, item.unit);
    return this.prisma.$transaction([
      this.prisma.stockMovement.create({ data: { type: 'ENTRADA', quantity, unit, value: entryValue, stockItemId: id, supplierId: supplierId, }}),
      this.prisma.stockItem.update({ where: { id }, data: { quantity: { increment: quantityInBaseUnit }, totalValue: { increment: entryValue } }}),
    ]);
  }

  async removeStock(id: string, stockExitDto: StockExitDto) {
    const { quantity, unit, reason, password } = stockExitDto;
    if (password !== process.env.ADMIN_PASSWORD) {
      throw new UnauthorizedException('Senha de administrador inválida.');
    }
    const item = await this.prisma.stockItem.findUniqueOrThrow({ where: { id } });
    const quantityToRemoveInBaseUnit = this.convertToBaseUnit(quantity, unit, item.unit);
    if (item.quantity < quantityToRemoveInBaseUnit) {
      throw new BadRequestException(`Quantidade insuficiente. Estoque atual: ${item.quantity} ${item.unit}.`);
    }
    const valuePerUnit = item.totalValue > 0 && item.quantity > 0 ? item.totalValue / item.quantity : 0;
    const valueToRemove = valuePerUnit * quantityToRemoveInBaseUnit;
    return this.prisma.$transaction([
      this.prisma.stockMovement.create({ data: { type: 'SAIDA', quantity, unit, reason, stockItemId: id }}),
      this.prisma.stockItem.update({ where: { id }, data: { quantity: { decrement: quantityToRemoveInBaseUnit }, totalValue: { decrement: valueToRemove } }}),
    ]);
  }
}