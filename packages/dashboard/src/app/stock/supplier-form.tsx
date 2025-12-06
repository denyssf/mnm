"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreateSupplierDto } from "@mnm/types";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createSupplier } from "./supplier.service";
import { toast } from "sonner";

const formSchema = z.object({
  name: z.string().min(2, "O nome/razão social é obrigatório."),
  phone: z.string().optional(),
  cnpj: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface SupplierFormProps {
  onSuccess: (newSupplier: CreateSupplierDto & { id: string }) => void;
  onCancel: () => void;
}

export function SupplierForm({ onSuccess, onCancel }: SupplierFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", phone: "", cnpj: "" },
  });

  const handleSubmit = async (values: FormValues) => {
    try {
      const newSupplier = await createSupplier(values);
      toast.success("Fornecedor cadastrado com sucesso!");
      onSuccess(newSupplier);
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 p-4">
        <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nome / Razão Social</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
        <FormField control={form.control} name="phone" render={({ field }) => ( <FormItem><FormLabel>Telefone (Opcional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
        <FormField control={form.control} name="cnpj" render={({ field }) => ( <FormItem><FormLabel>CNPJ (Opcional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
        <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Salvando...' : 'Salvar Fornecedor'}
            </Button>
        </div>
      </form>
    </Form>
  )
}