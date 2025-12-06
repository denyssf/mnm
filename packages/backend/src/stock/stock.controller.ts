import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { StockService } from './stock.service';
import { CreateStockItemDto, UpdateStockItemDto, FindAllStockDto, StockEntryDto, StockExitDto } from '@mnm/types';

@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get('portions/all')
  findAllPortions() {
    return this.stockService.findAllPortions();
  }

  @Post()
  create(@Body() createStockItemDto: CreateStockItemDto) {
    return this.stockService.create(createStockItemDto);
  }

  @Get()
  findAll(@Query() query: FindAllStockDto) {
    return this.stockService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.stockService.findOne(id);
  }

  @Post(':id/entry')
  addStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() stockEntryDto: StockEntryDto
  ) {
    return this.stockService.addStock(id, stockEntryDto);
  }

  @Post(':id/exit')
  removeStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() stockExitDto: StockExitDto
  ) {
    return this.stockService.removeStock(id, stockExitDto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStockItemDto: UpdateStockItemDto,
  ) {
    return this.stockService.update(id, updateStockItemDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.stockService.remove(id);
  }
}