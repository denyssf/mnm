import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FinancialEntryType } from '@prisma/client';

@Injectable()
export class FinancialService {
  constructor(private readonly prisma: PrismaService) {}

  // Lógica para Categorias
  createCategory(data: { name: string; type: FinancialEntryType }) {
    return this.prisma.financialCategory.create({ data });
  }

  findAllCategories() {
    return this.prisma.financialCategory.findMany();
  }

  // Lógica para Lançamentos
  createEntry(data: { description: string; amount: number; type: FinancialEntryType; date: Date; categoryId: string; invoiceUrl?: string }) {
    return this.prisma.financialEntry.create({
      data: {
        ...data,
        amount: Number(data.amount) // Garante que o valor seja um número
      }
    });
  }

  findAllEntries() {
    return this.prisma.financialEntry.findMany({
      include: {
        category: true, // Inclui os detalhes da categoria em cada lançamento
      },
      orderBy: {
        date: 'desc',
      },
    });
  }
}