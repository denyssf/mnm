// packages/backend/src/supplier/supplier.service.ts

import { Injectable } from '@nestjs/common';
import { CreateSupplierDto, UpdateSupplierDto } from '@mnm/types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupplierService {
  constructor(private readonly prisma: PrismaService) {}

  create(createSupplierDto: CreateSupplierDto) {
    return this.prisma.supplier.create({
      data: createSupplierDto,
    });
  }

  findAll() {
    return this.prisma.supplier.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }
}