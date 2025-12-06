"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { MonthlyWeekData, ChartDataPoint } from "./report-service";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

type MainPeriod = 'week' | 'month' | 'year';

interface ReportChartProps {
  fetchData: (period: MainPeriod) => Promise<ChartDataPoint[]>;
  fetchAdvancedData?: (year: number, month: number) => Promise<MonthlyWeekData[]>;
  title: string;
  dataKey: string;
  dataName: string;
  fillColor: string;
  yAxisFormatter?: (value: any) => string;
  showAdvancedFilter?: boolean;
  initialPeriod?: MainPeriod;
}

export function ReportChart({
  fetchData,
  fetchAdvancedData,
  title,
  dataKey,
  dataName,
  fillColor,
  yAxisFormatter,
  showAdvancedFilter = false,
  initialPeriod = 'month',
}: ReportChartProps) {

  const [mainPeriod, setMainPeriod] = useState<MainPeriod>(initialPeriod);
  const [simpleData, setSimpleData] = useState<ChartDataPoint[]>([]);
  
  const [advancedYear, setAdvancedYear] = useState<number | null>(null);
  const [advancedMonth, setAdvancedMonth] = useState<number | null>(null);
  const [weeksData, setWeeksData] = useState<MonthlyWeekData[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<string>("");

  const [isLoading, setIsLoading] = useState(true);

  const handleSimpleSearch = useCallback(() => {
    setIsLoading(true);
    fetchData(mainPeriod).then(setSimpleData).finally(() => setIsLoading(false));
  }, [fetchData, mainPeriod]);
  
  const handleAdvancedSearch = useCallback(() => {
    if (!fetchAdvancedData || !advancedYear || !advancedMonth) return;
    setIsLoading(true);
    fetchAdvancedData(advancedYear, advancedMonth)
      .then(data => {
        setWeeksData(data);
        if (data.length > 0) {
          setSelectedWeek(String(data[0].week));
        } else {
          setSelectedWeek("");
        }
      })
      .finally(() => setIsLoading(false));
  }, [advancedYear, advancedMonth, fetchAdvancedData]);

  const handlePeriodSelection = (period: MainPeriod) => {
    setAdvancedYear(null);
    setAdvancedMonth(null);
    setWeeksData([]);
    setSelectedWeek("");
    setMainPeriod(period);
  };

  useEffect(() => {
    if (advancedYear && advancedMonth) {
      handleAdvancedSearch();
    } else {
      handleSimpleSearch();
    }
  }, [advancedYear, advancedMonth, handleSimpleSearch, handleAdvancedSearch]);

  const advancedChartData = useMemo(() => {
    if (!selectedWeek) return [];
    return weeksData.find(w => w.week === Number(selectedWeek))?.data || [];
  }, [weeksData, selectedWeek]);

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: format(new Date(2000, i), 'MMMM', { locale: ptBR }) }));

  const shouldShowAdvancedControls = showAdvancedFilter && mainPeriod === 'week';
  const isAdvancedViewActive = weeksData.length > 0;
  const chartData = isAdvancedViewActive ? advancedChartData : simpleData;

  const getDynamicLabel = () => {
    const periodLabels: Record<MainPeriod, string> = { week: "Últimos 7 dias", month: "Visão Geral do Ano", year: "Total por Ano" };
    if (!isAdvancedViewActive) return periodLabels[mainPeriod];
    if (!advancedYear || !advancedMonth) return "Selecione ano e mês para continuar.";
    if (weeksData.length === 0 && !isLoading) return "Nenhum dado para o período selecionado.";
    if (selectedWeek) {
        const monthLabel = months.find(m => m.value === advancedMonth)?.label || '';
        return `Semana ${selectedWeek} de ${monthLabel}/${advancedYear}`;
    }
    return "Carregando semanas...";
  };

  const currentLabel = getDynamicLabel();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <div className="flex gap-2">
            <Button variant={mainPeriod === 'week' ? 'default' : 'outline'} size="sm" onClick={() => handlePeriodSelection('week')}>Semana</Button>
            <Button variant={mainPeriod === 'month' ? 'default' : 'outline'} size="sm" onClick={() => handlePeriodSelection('month')}>Mês</Button>
            <Button variant={mainPeriod === 'year' ? 'default' : 'outline'} size="sm" onClick={() => handlePeriodSelection('year')}>Ano</Button>
          </div>
        </div>
        {shouldShowAdvancedControls && (
          <div className="flex items-center gap-2 pt-4 border-t mt-4">
            <Select value={advancedYear ? String(advancedYear) : ""} onValueChange={(v) => setAdvancedYear(Number(v))}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={advancedMonth ? String(advancedMonth) : ""} onValueChange={(v) => { setAdvancedMonth(Number(v)); setSelectedWeek(''); }}>
              <SelectTrigger className="w-[180px]" disabled={!advancedYear}>
                <SelectValue placeholder="Mês" />
              </SelectTrigger>
              <SelectContent>{months.map(m => <SelectItem key={m.value} value={String(m.value)}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={selectedWeek} onValueChange={setSelectedWeek} disabled={weeksData.length === 0}>
                <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Semana" />
                </SelectTrigger>
                <SelectContent>
                    {weeksData.map(w => (
                        <SelectItem key={w.week} value={String(w.week)}>Semana {w.week}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        )}
        <p className="text-sm text-muted-foreground pt-2 h-5">{currentLabel}</p>
      </CardHeader>
      <CardContent className="h-[400px] w-full">
        {isLoading ? <p className="text-center p-8">Carregando dados...</p> : chartData && chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={yAxisFormatter} />
              <Tooltip formatter={(value: number) => yAxisFormatter ? [yAxisFormatter(value), dataName] : [value, dataName]} />
              <Legend />
              <Bar dataKey="total" fill={fillColor} name={dataName} />
            </BarChart>
          </ResponsiveContainer>
        ) : <p className="text-center p-8 text-muted-foreground">Nenhum dado encontrado.</p>}
      </CardContent>
    </Card>
  );
}