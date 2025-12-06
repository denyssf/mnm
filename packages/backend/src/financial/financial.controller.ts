import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { FinancialService } from './financial.service';

@Controller('financial')
export class FinancialController {
  constructor(private readonly financialService: FinancialService) {}

  // Rotas para as categorias financeiras
  @Post('categories')
  createCategory(@Body() data: { name: string; type: 'INCOME' | 'EXPENSE' }) {
    return this.financialService.createCategory(data);
  }

  @Get('categories')
  findAllCategories() {
    return this.financialService.findAllCategories();
  }

  // Rotas para os lançamentos financeiros
  @Post('entries')
  createEntry(@Body() data: { description: string; amount: number; type: 'INCOME' | 'EXPENSE'; date: Date; categoryId: string; invoiceUrl?: string }) {
    return this.financialService.createEntry(data);
  }

  @Get('entries')
  findAllEntries() {
    return this.financialService.findAllEntries();
  }
}