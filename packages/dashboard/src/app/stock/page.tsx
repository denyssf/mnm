"use client";

import { useEffect, useState, useMemo } from "react";
import { PlusCircle, Search, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { getColumns } from "./columns";
import { getStockItems, StockItemWithSupplier, deleteStockItem } from "./stock.service";
import { toast } from "sonner";
import { StockItemForm } from "./stock-item-form";
import { StockEntryForm } from "./stock-entry-form";
import { StockExitForm } from "./stock-exit-form"; // Apenas uma importação aqui
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FindAllStockDto } from "@mnm/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";

export default function StockPage() {
  const [stockItems, setStockItems] = useState<StockItemWithSupplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<StockItemWithSupplier | null>(null);
  const [isEntryFormOpen, setIsEntryFormOpen] = useState(false);
  const [isExitFormOpen, setIsExitFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockItemWithSupplier | null>(null);
  const [filters, setFilters] = useState<FindAllStockDto>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  useEffect(() => {
    const timer = setTimeout(() => {
        setFilters(prev => ({...prev, name: searchTerm || undefined}));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setFilters(prev => ({
        ...prev,
        expiryDateStart: dateRange?.from,
        expiryDateEnd: dateRange?.to,
    }))
  }, [dateRange]);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const items = await getStockItems(filters);
      setStockItems(items);
    } catch (error) {
      toast.error("Falha ao carregar o estoque.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [filters]);

  const handleAddItemClick = () => { setItemToEdit(null); setIsFormOpen(true); };
  const handleEditItemClick = (item: StockItemWithSupplier) => { setItemToEdit(item); setIsFormOpen(true); };
  const handleDeleteItem = async (id: string) => { 
      try {
        await deleteStockItem(id);
        toast.success("Item excluído com sucesso!");
        fetchItems();
    } catch (error) {
        toast.error(error instanceof Error ? error.message : "Falha ao excluir o item.");
    }
   };
  
  const handleStockEntryClick = (item: StockItemWithSupplier) => {
    setSelectedItem(item);
    setIsEntryFormOpen(true);
  };
  
  const handleStockExitClick = (item: StockItemWithSupplier) => {
    setSelectedItem(item);
    setIsExitFormOpen(true);
  };

  const columns = useMemo(() => getColumns({
    onEdit: handleEditItemClick,
    onDelete: handleDeleteItem,
    onStockEntry: handleStockEntryClick,
    onStockExit: handleStockExitClick,
  }), [stockItems]); // Adicionado stockItems como dependência para forçar re-renderização se necessário


  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Estoque</h1>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-grow min-w-[250px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="Buscar por nome..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className={cn("w-[300px] justify-start text-left font-normal", !dateRange && "text-muted-foreground")}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange?.from ? (
                            dateRange.to ? (
                                <>
                                    {format(dateRange.from, "LLL dd, y", { locale: ptBR })} -{" "}
                                    {format(dateRange.to, "LLL dd, y", { locale: ptBR })}
                                </>
                            ) : (
                                format(dateRange.from, "LLL dd, y", { locale: ptBR })
                            )
                        ) : (
                            <span>Buscar por vencimento</span>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateRange?.from}
                        selected={dateRange}
                        onSelect={setDateRange}
                        numberOfMonths={2}
                        locale={ptBR}
                    />
                </PopoverContent>
            </Popover>
        </div>

        <Select value={filters.orderBy} onValueChange={(value) => setFilters(prev => ({...prev, orderBy: value as FindAllStockDto['orderBy']}))}>
            <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Ordenar por..." />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="name_asc">Nome (A-Z)</SelectItem>
                <SelectItem value="quantity_asc">Quantidade (Menor > Maior)</SelectItem>
                <SelectItem value="quantity_desc">Quantidade (Maior > Menor)</SelectItem>
                <SelectItem value="totalValue_desc">Valor (Mais Caro)</SelectItem>
                <SelectItem value="totalValue_asc">Valor (Mais Barato)</SelectItem>
            </SelectContent>
        </Select>
        <Button onClick={handleAddItemClick} className="ml-auto">
            <PlusCircle className="h-4 w-4 mr-2" />
            Adicionar Item
        </Button>
      </div>

      <div>
        <DataTable columns={columns} data={stockItems} isLoading={isLoading} />
      </div>
      
      <StockItemForm isOpen={isFormOpen} onOpenChange={setIsFormOpen} onSuccess={fetchItems} itemToEdit={itemToEdit}/>
      <StockEntryForm isOpen={isEntryFormOpen} onOpenChange={setIsEntryFormOpen} onSuccess={fetchItems} item={selectedItem} />
      <StockExitForm isOpen={isExitFormOpen} onOpenChange={setIsExitFormOpen} onSuccess={fetchItems} item={selectedItem} />
    </div>
  );
}