import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto, GetOrderHistoryQueryDto, UpdateOrderStatusDto } from '@mnm/types';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @Get()
  findAll() {
    return this.orderService.findAll();
  }

  @Get('history')
  findHistory(@Query() query: GetOrderHistoryQueryDto) {
    return this.orderService.findHistory(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.orderService.updateStatus(id, updateOrderStatusDto);
  }
}