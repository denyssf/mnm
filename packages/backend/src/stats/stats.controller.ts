import { Controller, Get, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { StatsService } from './stats.service';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('overview')
  getOverview() {
    return this.statsService.getOverview();
  }

  @Get('revenue')
  getRevenue(@Query('period') period: 'week' | 'month' | 'year' = 'week') {
    return this.statsService.getRevenue(period);
  }

  @Get('revenue-by-month-weeks')
  getRevenueByMonthWeeks(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.statsService.getRevenueByMonthWeeks(year, month);
  }

  @Get('order-volume')
  getOrderVolume(@Query('period') period: 'week' | 'month' | 'year' = 'week') {
    return this.statsService.getOrderVolume(period);
  }

  @Get('order-volume-by-month-weeks')
  getOrderVolumeByMonthWeeks(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.statsService.getOrderVolumeByMonthWeeks(year, month);
  }

  @Get('top-products')
  getTopProducts(
    @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit: number,
  ) {
    return this.statsService.getTopProducts(limit);
  }

  @Get('top-customers-by-revenue')
  getTopCustomersByRevenue(
    @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit: number,
  ) {
    return this.statsService.getTopCustomersByRevenue(limit);
  }

  @Get('top-customers-by-volume')
  getTopCustomersByVolume(
    @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit: number,
  ) {
    return this.statsService.getTopCustomersByVolume(limit);
  }

  @Get('customers')
  getCustomers() {
    return this.statsService.getCustomers();
  }

  @Get('customer-activity')
  getCustomerActivity(
    @Query('phone') phone: string,
    @Query('period') period: 'week' | 'month' = 'week',
  ) {
    return this.statsService.getCustomerActivity(phone, period);
  }

  @Get('customer-activity-by-month-weeks')
  getCustomerActivityByMonthWeeks(
    @Query('phone') phone: string,
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.statsService.getCustomerActivityByMonthWeeks(phone, year, month);
  }
}