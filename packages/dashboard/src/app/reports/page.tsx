"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ReportService } from "./report-service";
import { ReportChart } from "./ReportChart";
import { 
  CustomersReportTab, 
  TopCustomersReportTab, 
  TopProductsReportTab, 
  OverviewTab 
} from './report-tabs'; // Supondo que este arquivo ainda exista e esteja correto

export default function ReportsPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Relatórios</h1>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-6 mb-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="revenue">Entrada de Dinheiro</TabsTrigger>
          <TabsTrigger value="orders">Qtd. de Pedidos</TabsTrigger>
          <TabsTrigger value="customers">Clientes</TabsTrigger>
          <TabsTrigger value="top_customers">Top Clientes</TabsTrigger>
          <TabsTrigger value="top_products">Top Produtos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <OverviewTab />
        </TabsContent>

        <TabsContent value="revenue">
          <ReportChart
            title="Entrada de Dinheiro"
            fetchData={ReportService.getRevenue}
            fetchAdvancedData={ReportService.getRevenueByMonthWeeks}
            dataKey="total"
            dataName="Faturamento"
            fillColor="#8884d8"
            yAxisFormatter={(value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)}
            showAdvancedFilter={true} // Ativa a feature em "Entrada de Dinheiro"
          />
        </TabsContent>

        <TabsContent value="orders">
          <ReportChart
            title="Quantidade de Pedidos"
            fetchData={ReportService.getOrderVolume}
            fetchAdvancedData={ReportService.getOrderVolumeByMonthWeeks}
            dataKey="total"
            dataName="Pedidos"
            fillColor="#82ca9d"
            showAdvancedFilter={true} // Ativa a feature em "Qtd. de Pedidos"
          />
        </TabsContent>
        
        <TabsContent value="customers">
             <CustomersReportTab />
        </TabsContent>

        <TabsContent value="top_customers">
             <TopCustomersReportTab />
        </TabsContent>

        <TabsContent value="top_products">
             <TopProductsReportTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}