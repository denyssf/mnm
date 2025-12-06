import { Module } from '@nestjs/common';
import { DeliveryZoneService } from './delivery-zone.service';
import { DeliveryZoneController } from './delivery-zone.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [DeliveryZoneController],
  providers: [DeliveryZoneService],
})
export class DeliveryZoneModule {}