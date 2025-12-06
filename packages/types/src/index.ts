import 'reflect-metadata';

// Exporta TODOS os tipos e enums gerados pelo Prisma (a nossa fonte da verdade)
export * from '@prisma/client';

// Adicionado para o novo sistema de porções
import { Prisma } from '@prisma/client';
export type StockPortionWithItem = Prisma.StockPortionGetPayload<{
  include: {
    stockItem: {
      select: {
        name: true;
      };
    };
  };
}>;


// Exporta apenas os seus DTOs (Data Transfer Objects)
export * from './dtos/category.dto';
export * from './dtos/delivery-zone.dto';
export * from './dtos/order.dto';
export * from './dtos/product.dto';
export * from './dtos/history.dto';
export * from './dtos/promotion.dto';
export * from './dtos/apply-promo-code.dto';
export * from './dtos/stock.dto';
export * from './dtos/financial.dto';