import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { subDays, format, getYear, getMonth, startOfDay, endOfDay, startOfMonth, endOfMonth, eachDayOfInterval, getWeekOfMonth, startOfWeek, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { fromZonedTime, formatInTimeZone, toZonedTime } from 'date-fns-tz';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  // MÉTODOS EXISTENTES (sem alteração)
  async getOverview() {
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    const dailyRevenueResult = await this.prisma.order.aggregate({
      _sum: { total: true },
      where: { status: 'DELIVERED', createdAt: { gte: todayStart, lte: todayEnd } },
    });

    const dailyOrdersCount = await this.prisma.order.count({
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    });

    const topProductsResult = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      where: { order: { createdAt: { gte: todayStart, lte: todayEnd } } },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const productIds = topProductsResult.map(item => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true },
    });

    const topProducts = topProductsResult.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        name: product?.name || 'Produto Desconhecido',
        quantitySold: item._sum.quantity,
      };
    });

    return {
      dailyRevenue: dailyRevenueResult._sum.total || 0,
      dailyOrdersCount,
      topProducts,
    };
  }

  async getRevenue(period: 'week' | 'month' | 'year') {
    switch (period) {
      case 'month': return this.getMonthlyRevenue();
      case 'year': return this.getYearlyRevenue();
      case 'week': default: return this.getWeeklyRevenue();
    }
  }

  async getOrderVolume(period: 'week' | 'month' | 'year') {
    switch (period) {
      case 'month': return this.getMonthlyOrderVolume();
      case 'year': return this.getYearlyOrderVolume();
      case 'week': default: return this.getWeeklyOrderVolume();
    }
  }

  private async getWeeklyRevenue() {
    const endDate = new Date();
    const startDate = subDays(endDate, 6);
    const deliveredOrders = await this.prisma.order.findMany({
      where: { status: 'DELIVERED', createdAt: { gte: startDate, lte: endDate } },
      select: { total: true, createdAt: true },
    });
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(endDate, i);
      const dayName = format(date, 'EEE', { locale: ptBR });
      return { name: dayName.charAt(0).toUpperCase() + dayName.slice(1).replace('.', ''), total: 0 };
    }).reverse();

    deliveredOrders.forEach(order => {
      const dayNameRaw = format(order.createdAt, 'EEE', { locale: ptBR });
      const dayName = dayNameRaw.charAt(0).toUpperCase() + dayNameRaw.slice(1).replace('.', '');
      const dayData = weeklyData.find(d => d.name === dayName);
      if (dayData) { dayData.total += order.total; }
    });
    return weeklyData;
  }

  private async getMonthlyRevenue() {
    const endDate = new Date();
    const startDate = new Date(endDate.getFullYear(), 0, 1);
    const deliveredOrders = await this.prisma.order.findMany({
      where: { status: 'DELIVERED', createdAt: { gte: startDate, lte: endDate } },
      select: { total: true, createdAt: true },
    });
    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      name: format(new Date(2000, i), 'MMM', { locale: ptBR }),
      total: 0
    }));
    deliveredOrders.forEach(order => {
      const monthIndex = getMonth(order.createdAt);
      monthlyData[monthIndex].total += order.total;
    });
    return monthlyData;
  }

  private async getYearlyRevenue() {
    const deliveredOrders = await this.prisma.order.findMany({
      where: { status: 'DELIVERED' },
      select: { total: true, createdAt: true },
    });
    const yearlyDataMap = new Map<number, number>();
    deliveredOrders.forEach(order => {
      const year = getYear(order.createdAt);
      const currentTotal = yearlyDataMap.get(year) || 0;
      yearlyDataMap.set(year, currentTotal + order.total);
    });
    return Array.from(yearlyDataMap.entries()).map(([year, total]) => ({
      name: year.toString(),
      total
    })).sort((a, b) => parseInt(a.name) - parseInt(b.name));
  }

  private async getWeeklyOrderVolume() {
    const endDate = new Date();
    const startDate = subDays(endDate, 6);
    const orders = await this.prisma.order.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
      select: { createdAt: true },
    });
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(endDate, i);
      const dayName = format(date, 'EEE', { locale: ptBR });
      return { name: dayName.charAt(0).toUpperCase() + dayName.slice(1).replace('.', ''), total: 0 };
    }).reverse();
    orders.forEach(order => {
      const dayNameRaw = format(order.createdAt, 'EEE', { locale: ptBR });
      const dayName = dayNameRaw.charAt(0).toUpperCase() + dayNameRaw.slice(1).replace('.', '');
      const dayData = weeklyData.find(d => d.name === dayName);
      if (dayData) { dayData.total += 1; }
    });
    return weeklyData;
  }

  private async getMonthlyOrderVolume() {
    const endDate = new Date();
    const startDate = new Date(endDate.getFullYear(), 0, 1);
    const orders = await this.prisma.order.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
      select: { createdAt: true },
    });
    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      name: format(new Date(2000, i), 'MMM', { locale: ptBR }),
      total: 0
    }));
    orders.forEach(order => {
      const monthIndex = getMonth(order.createdAt);
      monthlyData[monthIndex].total += 1;
    });
    return monthlyData;
  }

  private async getYearlyOrderVolume() {
    const orders = await this.prisma.order.findMany({
      select: { createdAt: true },
    });
    const yearlyDataMap = new Map<number, number>();
    orders.forEach(order => {
      const year = getYear(order.createdAt);
      const currentTotal = yearlyDataMap.get(year) || 0;
      yearlyDataMap.set(year, currentTotal + 1);
    });
    return Array.from(yearlyDataMap.entries()).map(([year, total]) => ({
      name: year.toString(),
      total
    })).sort((a, b) => parseInt(a.name) - parseInt(b.name));
  }

  async getTopProducts(limit: number) {
    const result = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });
    
    const productIds = result.map(item => item.productId);
    const products = await this.prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true }
    });
    
    return result.map(item => {
        const product = products.find(p => p.id === item.productId);
        return {
            name: product?.name || 'Produto Desconhecido',
            total: item._sum.quantity,
        }
    });
  }
  
  async getTopCustomersByRevenue(limit: number) {
      const result = await this.prisma.order.groupBy({
          by: ['customerName', 'customerPhone'],
          _sum: { total: true },
          where: { status: 'DELIVERED' },
          orderBy: { _sum: { total: 'desc' } },
          take: limit
      });

      return result.map(customer => ({
          name: customer.customerName,
          total: customer._sum.total
      }));
  }

  async getTopCustomersByVolume(limit: number) {
    const result = await this.prisma.order.groupBy({
      by: ['customerName', 'customerPhone'],
      _count: { _all: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    return result.map(customer => ({
      name: customer.customerName,
      total: customer._count._all,
    }));
  }

  async getCustomers() {
    const customers = await this.prisma.order.groupBy({
      by: ['customerName', 'customerPhone'],
      _count: { customerPhone: true },
      orderBy: { customerName: 'asc' },
    });

    return customers.map(c => ({
      name: c.customerName,
      phone: c.customerPhone,
      orderCount: c._count.customerPhone,
    }));
  }

  async getCustomerActivity(phone: string, period: 'week' | 'month') {
    if (period === 'week') {
      const endDate = new Date();
      const startDate = subDays(endDate, 6);
      const orders = await this.prisma.order.findMany({
        where: { customerPhone: phone, createdAt: { gte: startDate, lte: endDate } },
        select: { total: true, createdAt: true },
      });
      const weeklyData = Array.from({ length: 7 }, (_, i) => {
        const date = subDays(endDate, i);
        const dayName = format(date, 'EEE', { locale: ptBR });
        return { name: dayName.charAt(0).toUpperCase() + dayName.slice(1).replace('.', ''), total: 0 };
      }).reverse();
      orders.forEach(order => {
        const dayNameRaw = format(order.createdAt, 'EEE', { locale: ptBR });
        const dayName = dayNameRaw.charAt(0).toUpperCase() + dayNameRaw.slice(1).replace('.', '');
        const dayData = weeklyData.find(d => d.name === dayName);
        if (dayData) { dayData.total += order.total; }
      });
      return weeklyData;
    } else {
      const endDate = new Date();
      const startDate = new Date(endDate.getFullYear(), 0, 1);
      const orders = await this.prisma.order.findMany({
        where: { customerPhone: phone, createdAt: { gte: startDate, lte: endDate } },
        select: { total: true, createdAt: true },
      });
      const monthlyData = Array.from({ length: 12 }, (_, i) => ({
        name: format(new Date(2000, i), 'MMM', { locale: ptBR }),
        total: 0
      }));
      orders.forEach(order => {
        const monthIndex = getMonth(order.createdAt);
        monthlyData[monthIndex].total += order.total;
      });
      return monthlyData;
    }
  }

  async getRevenueByMonthWeeks(year: number, month: number) {
    return this.getAggregatedDataByMonthWeeks(year, month, 'revenue', null);
  }

  async getOrderVolumeByMonthWeeks(year: number, month: number) {
    return this.getAggregatedDataByMonthWeeks(year, month, 'volume', null);
  }

  async getCustomerActivityByMonthWeeks(phone: string, year: number, month: number) {
    return this.getAggregatedDataByMonthWeeks(year, month, 'revenue', phone);
  }

  private async getAggregatedDataByMonthWeeks(
    year: number, 
    month: number, 
    metric: 'revenue' | 'volume',
    phone: string | null
  ) {
    const timeZone = 'America/Sao_Paulo';
    
    const firstDayOfMonth = new Date(year, month - 1, 1);
    const lastDayOfMonth = new Date(year, month, 0);

    const startDate = fromZonedTime(firstDayOfMonth, timeZone);
    const endDate = fromZonedTime(new Date(lastDayOfMonth.setHours(23, 59, 59, 999)), timeZone);

    const orders = await this.prisma.order.findMany({
      where: {
        ...(metric === 'revenue' && { status: 'DELIVERED' }),
        ...(phone && { customerPhone: phone }),
        createdAt: { gte: startDate, lte: endDate },
      },
      select: { total: true, createdAt: true },
    });

    const dailyMetrics = new Map<string, { total: number; count: number }>();
    orders.forEach(order => {
      const dayKey = formatInTimeZone(order.createdAt, timeZone, 'yyyy-MM-dd');
      const currentMetric = dailyMetrics.get(dayKey) || { total: 0, count: 0 };
      dailyMetrics.set(dayKey, {
        total: currentMetric.total + order.total,
        count: currentMetric.count + 1
      });
    });
    
    const weeks: { week: number; data: { name: string; total: number }[] }[] = [];
    let currentDayIterator = startOfWeek(firstDayOfMonth, { weekStartsOn: 0 });
    let weekCounter = 1;

    while (currentDayIterator <= lastDayOfMonth) {
      const weekData: { name: string; total: number }[] = [];
      
      for (let i = 0; i < 7; i++) {
        const day = addDays(currentDayIterator, i);
        const dayKey = format(day, 'yyyy-MM-dd');
        const dayMetrics = dailyMetrics.get(dayKey);

        const rawDayName = format(day, 'EEE', { locale: ptBR });
        const dayName = rawDayName.charAt(0).toUpperCase() + rawDayName.slice(1).replace('.', '');

        let totalForDay = 0;
        if (dayMetrics && getMonth(day) === month -1) {
            totalForDay = metric === 'revenue' ? dayMetrics.total : dayMetrics.count;
        }
        
        weekData.push({ name: dayName, total: totalForDay });
      }
      
      weeks.push({
        week: weekCounter,
        data: weekData,
      });

      currentDayIterator = addDays(currentDayIterator, 7);
      weekCounter++;
    }

    return weeks;
  }
}