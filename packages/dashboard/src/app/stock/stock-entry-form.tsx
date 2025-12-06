"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { StockEntryDto, WeightUnit, Supplier } from "@mnm/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addStockEntry, StockItemWithSupplier } from "./stock.service";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { getSuppliers } from "./supplier.service";
import { SupplierForm } from "./supplier-form";

const formSchema = z.object({
  quantity: z.coerce.number().min(0.01, "A quantidade deve ser maior que zero."),
  unit: z.nativeEnum(WeightUnit),
  entryValue: z.coerce.number().min(0, "O valor de custo não pode ser negativo."),
  supplierId: z.string().uuid("Selecione um fornecedor."),
  password: z.string().min(1, "A senha é obrigatória."),
});

type FormValues = z.infer<typeof formSchema>;

interface StockEntryFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  item: StockItemWithSupplier | null;
}

export function StockEntryForm({ isOpen, onOpenChange, onSuccess, item }: StockEntryFormProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { quantity: 0, entryValue: 0, password: "" },
  });

  const fetchSuppliers = useCallback(async () => {
    getSuppliers().then(setSuppliers);
  }, []);

  useEffect(() => {
    if (isOpen) {
        fetchSuppliers();
        form.reset({
            quantity: 0,
            unit: (item?.unit as unknown as WeightUnit) || WeightUnit.UN,
            entryValue: 0,
            supplierId: item?.supplierId || "",
            password: "",
        });
    }
  }, [isOpen, item, form, fetchSuppliers]);

  const handleSupplierSuccess = (newSupplier: Supplier) => {
    fetchSuppliers().then(() => {
        form.setValue('supplierId', newSupplier.id);
        setIsSupplierFormOpen(false);
    });
  };

  const handleSubmit = async (values: FormValues) => {
    if (!item) return;

    try {
      await addStockEntry(item.id, values as StockEntryDto);
      toast.success(`Entrada de ${values.quantity} ${values.unit} para "${item.name}" registrada!`);
      onSuccess();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    }
  };

  if (!item) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Entrada: {item.name}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="grid grid-cols-[1fr_auto] gap-4">
                <FormField control={form.control} name="quantity" render={({ field }) => ( <FormItem><FormLabel>Quantidade a Adicionar</FormLabel><FormControl><Input type="number" step="any" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="unit" render={({ field }) => ( <FormItem className="w-[120px]"><FormLabel>Unidade</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent> {Object.values(WeightUnit).map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)} </SelectContent></Select><FormMessage /></FormItem> )}/>
              </div>
              <FormField control={form.control} name="entryValue" render={({ field }) => ( <FormItem><FormLabel>Valor de Custo (Total da Entrada)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="supplierId" render={({ field }) => ( <FormItem><FormLabel>Fornecedor</FormLabel><div className="flex gap-2"><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..."/></SelectTrigger></FormControl><SelectContent> {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)} </SelectContent></Select><Button type="button" variant="outline" size="icon" onClick={() => setIsSupplierFormOpen(true)}><PlusCircle className="h-4 w-4"/></Button></div><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="password" render={({ field }) => ( <FormItem><FormLabel>Senha de Administrador</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting ? 'Salvando...' : 'Confirmar Entrada'}
                  </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <Dialog open={isSupplierFormOpen} onOpenChange={setIsSupplierFormOpen}>
        <DialogContent><DialogHeader><DialogTitle>Cadastrar Fornecedor</DialogTitle></DialogHeader><SupplierForm onSuccess={handleSupplierSuccess} onCancel={() => setIsSupplierFormOpen(false)}/></DialogContent>
      </Dialog>
    </>
  )
}