"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReportService, TopCustomerData, TopProductData, OverviewStatsData, CustomerData } from "./report-service";
import { ReportChart } from "./ReportChart";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function OverviewTab() {
    const [stats, setStats] = useState<OverviewStatsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        ReportService.getOverview().then(setStats).finally(() => setIsLoading(false));
    }, []);

    if (isLoading) return <p className="text-center p-8">Carregando...</p>;
    if (!stats) return <p className="text-center p-8 text-red-500">Erro ao carregar estatísticas do dia.</p>;

    return (
        <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader><CardTitle>Faturamento do Dia</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(stats.dailyRevenue)}</p>
                        <p className="text-xs text-muted-foreground">Soma dos pedidos entregues hoje.</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Pedidos Hoje</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{stats.dailyOrdersCount}</p>
                        <p className="text-xs text-muted-foreground">Total de pedidos recebidos hoje.</p>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader><CardTitle>Produtos Mais Vendidos Hoje</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow><TableHead>Produto</TableHead><TableHead className="text-right">Quantidade Vendida</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {stats.topProducts.map((product) => (
                                <TableRow key={product.name}><TableCell className="font-medium">{product.name}</TableCell><TableCell className="text-right">{product.quantitySold}</TableCell></TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

export function TopProductsReportTab() {
  const [data, setData] = useState<TopProductData[]>([]);
  const [limit, setLimit] = useState(5);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    ReportService.getTopProducts(limit).then(setData).finally(() => setIsLoading(false));
  }, [limit]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Top Produtos Mais Vendidos</CardTitle>
        <div className="flex items-center gap-2">
            <Label htmlFor="limit-products">Mostrar Top:</Label>
            <Input 
                id="limit-products"
                type="number"
                defaultValue={limit}
                onChange={(e) => setLimit(Number(e.target.value) || 5)}
                className="w-20"
            />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <p>Carregando...</p> : (
            <Table>
                <TableHeader><TableRow><TableHead>Produto</TableHead><TableHead className="text-right">Quantidade Vendida</TableHead></TableRow></TableHeader>
                <TableBody>
                    {data.map((item) => (
                        <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell className="text-right">{item.total}</TableCell></TableRow>
                    ))}
                </TableBody>
            </Table>
        )}
      </CardContent>
    </Card>
  )
}

export function TopCustomersReportTab() {
    const [data, setData] = useState<TopCustomerData[]>([]);
    const [limit, setLimit] = useState(5);
    const [isLoading, setIsLoading] = useState(true);
  
    useEffect(() => {
      setIsLoading(true);
      ReportService.getTopCustomersByRevenue(limit).then(setData).finally(() => setIsLoading(false));
    }, [limit]);
  
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Top Clientes por Faturamento</CardTitle>
          <div className="flex items-center gap-2">
              <Label htmlFor="limit-customers">Mostrar Top:</Label>
              <Input 
                  id="limit-customers"
                  type="number"
                  defaultValue={limit}
                  onChange={(e) => setLimit(Number(e.target.value) || 5)}
                  className="w-20"
              />
          </div>
        </CardHeader>
        <CardContent>
            {isLoading ? <p>Carregando...</p> : (
                <Table>
                    <TableHeader><TableRow><TableHead>Cliente</TableHead><TableHead className="text-right">Total Gasto</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {data.map((item) => (
                            <TableRow key={item.name}><TableCell>{item.name}</TableCell><TableCell className="text-right">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(item.total)}</TableCell></TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </CardContent>
      </Card>
    )
  }

export function CustomersReportTab() {
  const [customers, setCustomers] = useState<CustomerData[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerData | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(true);
  
  const fetchCustomerActivity = useCallback((period: 'week' | 'month' | 'year') => {
    if (!selectedCustomer) return Promise.resolve([]);
    if (period === 'year') {
        toast.info("A visão anual para um cliente específico não está implementada.");
        return Promise.resolve([]);
    }
    return ReportService.getCustomerActivity(selectedCustomer.phone, period);
  }, [selectedCustomer]);

  const fetchCustomerActivityAdvanced = useCallback((year: number, month: number) => {
    if (!selectedCustomer) return Promise.resolve([]);
    return ReportService.getCustomerActivityByMonthWeeks(selectedCustomer.phone, year, month);
  }, [selectedCustomer]);

  useEffect(() => {
    ReportService.getCustomers().then(setCustomers).finally(() => setIsLoadingList(false));
  }, []);

  return (
    <Card className="h-[520px]">
        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] h-full">
            <div className="flex flex-col border-r">
                <div className="p-4 border-b">
                    <h3 className="text-lg font-semibold">Lista de Clientes</h3>
                </div>
                <ScrollArea className="flex-grow">
                    {isLoadingList ? <p className="p-4 text-center">Carregando...</p> : (
                        customers.map(customer => (
                            <div
                                key={customer.phone}
                                onClick={() => setSelectedCustomer(customer)}
                                className={cn( "p-4 border-b cursor-pointer hover:bg-accent", selectedCustomer?.phone === customer.phone && 'bg-accent' )}
                            >
                                <p className="font-semibold">{customer.name}</p>
                                <p className="text-sm text-muted-foreground">{customer.phone} - {customer.orderCount} pedido(s)</p>
                            </div>
                        ))
                    )}
                </ScrollArea>
            </div>
            <div className="w-full h-full">
                {selectedCustomer ? (
                    <ReportChart
                        key={selectedCustomer.phone}
                        fetchData={fetchCustomerActivity}
                        fetchAdvancedData={fetchCustomerActivityAdvanced}
                        showAdvancedFilter={true}
                        title={`Atividade de ${selectedCustomer.name}`}
                        dataKey="total"
                        dataName="Faturamento"
                        fillColor="#ffc658"
                        yAxisFormatter={(value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)}
                        initialPeriod="month"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-muted-foreground">Selecione um cliente para ver sua atividade.</p>
                    </div>
                )}
            </div>
        </div>
    </Card>
  )
}