import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import { DeliveryZoneService } from './delivery-zone.service';
import { CreateDeliveryZoneDto, UpdateDeliveryZoneDto } from '@mnm/types';

@Controller('delivery-zones')
export class DeliveryZoneController {
  constructor(private readonly deliveryZoneService: DeliveryZoneService) {}

  @Post()
  create(@Body() createDeliveryZoneDto: CreateDeliveryZoneDto) {
    return this.deliveryZoneService.create(createDeliveryZoneDto);
  }

  @Get('active')
  findAllActive() {
    return this.deliveryZoneService.findAllActive();
  }

  @Get()
  findAll() {
    return this.deliveryZoneService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const zone = await this.deliveryZoneService.findOne(id);
    if (!zone) {
      throw new NotFoundException(`Zona de entrega com ID ${id} não encontrada.`);
    }
    return zone;
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDeliveryZoneDto: UpdateDeliveryZoneDto,
  ) {
    return this.deliveryZoneService.update(id, updateDeliveryZoneDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deliveryZoneService.remove(id);
  }
}