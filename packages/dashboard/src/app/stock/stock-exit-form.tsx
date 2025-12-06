"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { StockExitDto, WeightUnit } from "@mnm/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { removeStockEntry, StockItemWithSupplier } from "./stock.service";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect } from "react";

const formSchema = z.object({
  quantity: z.coerce.number().min(0.01, "A quantidade deve ser maior que zero."),
  unit: z.nativeEnum(WeightUnit),
  reason: z.string().optional(),
  password: z.string().min(1, "A senha é obrigatória."),
});

type FormValues = z.infer<typeof formSchema>;

interface StockExitFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  item: StockItemWithSupplier | null;
}

export function StockExitForm({ isOpen, onOpenChange, onSuccess, item }: StockExitFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { quantity: 0, reason: "", password: "" },
  });

  useEffect(() => {
    if (isOpen) {
        form.reset({
            quantity: 0,
            unit: (item?.unit as unknown as WeightUnit) || WeightUnit.UN,
            reason: "",
            password: "",
        });
    }
  }, [isOpen, item, form]);

  const handleSubmit = async (values: FormValues) => {
    if (!item) return;

    try {
      await removeStockEntry(item.id, values as StockExitDto);
      toast.success(`Saída de ${values.quantity} ${values.unit} para "${item.name}" registrada!`);
      onSuccess();
      onOpenChange(false);
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    }
  };

  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar Saída: {item.name}</DialogTitle>
          <DialogDescription>
            Estoque atual: {item.quantity} {item.unit}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-[1fr_auto] gap-4">
                <FormField control={form.control} name="quantity" render={({ field }) => ( <FormItem><FormLabel>Quantidade a Retirar</FormLabel><FormControl><Input type="number" step="any" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="unit" render={({ field }) => ( <FormItem className="w-[120px]"><FormLabel>Unidade</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent> {Object.values(WeightUnit).map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)} </SelectContent></Select><FormMessage /></FormItem> )}/>
            </div>
            <FormField control={form.control} name="reason" render={({ field }) => ( <FormItem><FormLabel>Motivo da Retirada (Opcional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem> )}/>
            <FormField control={form.control} name="password" render={({ field }) => ( <FormItem><FormLabel>Senha de Administrador</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )}/>
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Salvando...' : 'Confirmar Saída'}
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}