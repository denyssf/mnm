"use client";

import { useEffect, useState } from "react";
import { Control, useFieldArray } from "react-hook-form";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Trash2, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ProductFormValues } from "./product-form";
import { FormLabel } from "@/components/ui/form";
import { getStockPortions } from "../stock/stock-portion.service";
import { StockPortionWithItem } from "@mnm/types";

interface ComponentsManagerProps {
  control: Control<ProductFormValues>;
}

type StockPortionOption = {
    value: string; // portionId
    label: string;
};

export function ComponentsManager({ control }: ComponentsManagerProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "components",
  });

  const [stockPortions, setStockPortions] = useState<StockPortionWithItem[]>([]);
  const [options, setOptions] = useState<StockPortionOption[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function fetchStockPortions() {
      try {
        const portions = await getStockPortions();
        setStockPortions(portions);
        setOptions(portions.map(p => ({
            value: p.id,
            label: `${p.stockItem.name} - ${p.name} (${p.quantity} ${p.unit})`
        })));
      } catch (error) {
        toast.error("Falha ao carregar porções do estoque.");
      }
    }
    fetchStockPortions();
  }, []);

  const handleSelect = (stockPortionId: string) => {
    if (fields.some(field => field.stockPortionId === stockPortionId)) {
        toast.info("Este componente já foi adicionado.");
        return;
    }
    append({ stockPortionId });
    setOpen(false);
  };

  return (
    <div className="space-y-4">
        <FormLabel>Componentes (Receita)</FormLabel>
        <div className="rounded-md border p-4 space-y-4">
            {fields.map((field, index) => {
                const selectedOption = options.find(opt => opt.value === field.stockPortionId);
                return (
                    <div key={field.id} className="flex items-center gap-4">
                        <Input
                            className="flex-1"
                            disabled
                            value={selectedOption?.label || 'Carregando...'}
                        />
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                );
            })}

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button type="button" variant="outline" role="combobox" aria-expanded={open} className="w-full justify-start">
                        <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Componente
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                        <CommandInput placeholder="Buscar porção do estoque..." />
                        <CommandList>
                            <CommandEmpty>Nenhuma porção encontrada.</CommandEmpty>
                            <CommandGroup>
                                {options.map((item) => (
                                    <CommandItem
                                        key={item.value}
                                        value={item.label}
                                        onSelect={() => handleSelect(item.value)}
                                    >
                                        {item.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    </div>
  );
}