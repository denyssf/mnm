import { Module } from '@nestjs/common';
import { ProductModule } from './product/product.module';
import { PrismaModule } from './prisma/prisma.module';
import { OrderModule } from './order/order.module';
import { EventsModule } from './events/events.module';
import { DeliveryZoneModule } from './delivery-zone/delivery-zone.module';
import { StatsModule } from './stats/stats.module';
import { CategoryModule } from './category/category.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { PromotionsModule } from './promotions/promotions.module';
import { StockModule } from './stock/stock.module';
import { SupplierModule } from './supplier/supplier.module';
import { FinancialModule } from './financial/financial.module'; // <-- 1. Importa o novo módulo

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), '..', '..', 'public'),
    }),
    ProductModule,
    PrismaModule,
    OrderModule,
    EventsModule,
    DeliveryZoneModule,
    StatsModule,
    CategoryModule,
    PromotionsModule,
    StockModule,
    SupplierModule,
    FinancialModule, // <-- 2. Adiciona o módulo à lista
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}