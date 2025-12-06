// packages/backend/src/supplier/supplier.controller.ts

import { Controller, Get, Post, Body } from '@nestjs/common';
import { SupplierService } from './supplier.service';
import { CreateSupplierDto } from '@mnm/types';

@Controller('suppliers')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

  @Post()
  create(@Body() createSupplierDto: CreateSupplierDto) {
    return this.supplierService.create(createSupplierDto);
  }

  @Get()
  findAll() {
    return this.supplierService.findAll();
  }
}