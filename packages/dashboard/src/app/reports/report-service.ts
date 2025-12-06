import { toast } from "sonner";

export type Period = 'week' | 'month' | 'year';

export interface ChartDataPoint {
  name: string;
  total: number;
}

export interface TopProductData {
  name: string;
  total: number;
}

export interface TopCustomerData {
  name: string;
  total: number;
}

export interface OverviewStatsData {
  dailyRevenue: number;
  dailyOrdersCount: number;
  topProducts: {
    name: string;
    quantitySold: number;
  }[];
}

export interface CustomerData {
    name: string;
    phone: string;
    orderCount: number;
}

export interface DailyData {
    name: string; 
    total: number;
}
  
export interface MonthlyWeekData {
    week: number;
    data: DailyData[];
}

export const ReportService = {
  async getOverview(): Promise<OverviewStatsData | null> {
    try {
      const response = await fetch(`http://localhost:3001/stats/overview`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao buscar visão geral.`);
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar visão geral.");
      console.error(error);
      return null;
    }
  },
  
  async getCustomerActivityByMonthWeeks(phone: string, year: number, month: number): Promise<MonthlyWeekData[]> {
    try {
        const response = await fetch(`http://localhost:3001/stats/customer-activity-by-month-weeks?phone=${phone}&year=${year}&month=${month}`, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Falha ao buscar atividade semanal do cliente');
        }
        return response.json();
      } catch (error) {
        toast.error("Erro ao carregar dados de atividade semanal do cliente.");
        console.error(error);
        return [];
      }
  },

  async getRevenue(period: Period): Promise<ChartDataPoint[]> {
    try {
      const response = await fetch(`http://localhost:3001/stats/revenue?period=${period}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao buscar dados de faturamento para o período: ${period}`);
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar dados de faturamento.");
      console.error(error);
      return [];
    }
  },
  
  async getRevenueByMonthWeeks(year: number, month: number): Promise<MonthlyWeekData[]> {
    try {
        const response = await fetch(`http://localhost:3001/stats/revenue-by-month-weeks?year=${year}&month=${month}`, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Falha ao buscar faturamento semanal do mês');
        }
        return response.json();
      } catch (error) {
        toast.error("Erro ao carregar dados do filtro semanal.");
        console.error(error);
        return [];
      }
  },

  async getOrderVolume(period: Period): Promise<ChartDataPoint[]> {
    try {
      const response = await fetch(`http://localhost:3001/stats/order-volume?period=${period}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao buscar dados de volume de pedidos para o período: ${period}`);
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar dados de volume de pedidos.");
      console.error(error);
      return [];
    }
  },

  async getOrderVolumeByMonthWeeks(year: number, month: number): Promise<MonthlyWeekData[]> {
    try {
        const response = await fetch(`http://localhost:3001/stats/order-volume-by-month-weeks?year=${year}&month=${month}`, { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Falha ao buscar volume de pedidos semanal do mês');
        }
        return response.json();
      } catch (error) {
        toast.error("Erro ao carregar dados do filtro de volume semanal.");
        console.error(error);
        return [];
      }
  },

  async getTopProducts(limit: number): Promise<TopProductData[]> {
    try {
      const response = await fetch(`http://localhost:3001/stats/top-products?limit=${limit}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao buscar top produtos.`);
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar top produtos.");
      console.error(error);
      return [];
    }
  },

  async getTopCustomersByRevenue(limit: number): Promise<TopCustomerData[]> {
    try {
      const response = await fetch(`http://localhost:3001/stats/top-customers-by-revenue?limit=${limit}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao buscar top clientes.`);
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar top clientes.");
      console.error(error);
      return [];
    }
  },

  async getTopCustomersByVolume(limit: number): Promise<TopCustomerData[]> {
    try {
      const response = await fetch(`http://localhost:3001/stats/top-customers-by-volume?limit=${limit}`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Falha ao buscar top clientes por volume.`);
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar top clientes por volume.");
      console.error(error);
      return [];
    }
  },

  async getCustomers(): Promise<CustomerData[]> {
    try {
        const response = await fetch(`http://localhost:3001/stats/customers`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Falha ao buscar clientes.`);
        return response.json();
    } catch (error) {
        toast.error("Erro ao carregar lista de clientes.");
        console.error(error);
        return [];
    }
  },

  async getCustomerActivity(phone: string, period: 'week' | 'month'): Promise<ChartDataPoint[]> {
    try {
        const response = await fetch(`http://localhost:3001/stats/customer-activity?phone=${phone}&period=${period}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Falha ao buscar atividade do cliente.`);
        return response.json();
    } catch (error) {
        toast.error("Erro ao carregar atividade do cliente.");
        console.error(error);
        return [];
    }
  }
};