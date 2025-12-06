"use client";

import { useEffect, useState } from 'react';
import { GetOrderHistoryQueryDto, OrderStatus, HistoryPaginationMeta, OrderHistoryResponse } from '@mnm/types';
import { HistoryService } from '@/services/history.service';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { DateRange } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2, Eraser } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { OrderDetailsDialog, OrderWithDetails } from '@/components/order-details-dialog';
import { DataTable } from '@/components/data-table';
import { getColumns } from './columns';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const initialFilters: Partial<GetOrderHistoryQueryDto> = { page: 1, limit: 10 };

export default function HistoryPage() {
  const [historyData, setHistoryData] = useState<OrderHistoryResponse | null>(null);
  const [filters, setFilters] = useState<Partial<GetOrderHistoryQueryDto>>(initialFilters);
  const [isLoading, setIsLoading] = useState(true);
  const [date, setDate] = useState<DateRange | undefined>();
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [statusInput, setStatusInput] = useState<OrderStatus | 'ALL' | undefined>();

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      const data = await HistoryService.findHistory(filters);
      setHistoryData(data as any);
      setIsLoading(false);
    };

    const timer = setTimeout(() => {
        fetchHistory();
    }, 300);

    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    const isRangeComplete = date?.from && date?.to;
    const isCleared = !date?.from && !date?.to && (filters.startDate || filters.endDate);

    if (isRangeComplete || isCleared) {
        setFilters(prev => ({
            ...prev,
            startDate: date?.from,
            endDate: date?.to,
            page: 1,
        }));
    }
  }, [date, filters.startDate, filters.endDate]);

  const handleStatusChange = (status: OrderStatus | 'ALL') => {
    setStatusInput(status);
    setFilters(prev => ({
      ...prev,
      status: status === 'ALL' ? undefined : status,
      page: 1,
    }));
  };

  const handleNameFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNameInput(e.target.value);
    setFilters(prev => ({
      ...prev,
      customerName: e.target.value,
      page: 1,
    }));
  };
  
  const handleClearFilters = () => {
    setFilters(initialFilters);
    setDate(undefined);
    setNameInput('');
    setStatusInput(undefined); // <-- CORREÇÃO APLICADA AQUI
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const columns = getColumns(setSelectedOrder);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Histórico de Pedidos</h1>
        <p className="text-muted-foreground">Visualize e filtre pedidos antigos.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="Filtrar por nome..."
          value={nameInput}
          onChange={handleNameFilterChange}
          className="w-64"
        />
        <Select value={statusInput} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filtrar status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value={OrderStatus.DELIVERED}>Entregue</SelectItem>
            <SelectItem value={OrderStatus.CANCELED}>Cancelado</SelectItem>
            <SelectItem value={OrderStatus.RETURNED}>Devolvido</SelectItem>
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn("w-auto min-w-[240px] justify-start text-left font-normal")}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date?.from ? (
                date.to ? (
                  <>
                    {format(date.from, "dd/MM/yy")} - {format(date.to, "dd/MM/yy")}
                  </>
                ) : (
                  format(date.from, "PPP", { locale: ptBR })
                )
              ) : (
                <span>Selecione um período</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={date}
              onSelect={setDate}
              locale={ptBR}
            />
          </PopoverContent>
        </Popover>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleClearFilters}>
                        <Eraser className="h-4 w-4" />
                        <span className="sr-only">Limpar Filtros</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Limpar Filtros</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <DataTable columns={columns} data={historyData?.data || []} />
      )}
      
      {historyData && historyData.meta.totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(filters.page! - 1)}
            disabled={filters.page === 1}
          >
            Anterior
          </Button>
          <span className="text-sm">
            Página {filters.page} de {historyData.meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(filters.page! + 1)}
            disabled={filters.page === historyData.meta.totalPages}
          >
            Próxima
          </Button>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailsDialog
          order={selectedOrder}
          open={!!selectedOrder}
          onOpenChange={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}