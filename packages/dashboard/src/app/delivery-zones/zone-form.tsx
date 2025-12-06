"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { DeliveryZone } from "@mnm/types";

// --- CORREÇÃO APLICADA AQUI ---
// Removemos o .default(true) do campo isActive
const formSchema = z.object({
  name: z.string().min(2, "O nome do bairro é obrigatório."),
  deliveryFee: z.number().min(0, "O valor deve ser positivo."),
  isActive: z.boolean(),
});

type ZoneFormValues = z.infer<typeof formSchema>;

interface ZoneFormProps {
  zone?: DeliveryZone | null;
  onSubmit: (data: ZoneFormValues) => void;
  isSaving: boolean;
}

export function ZoneForm({ zone, onSubmit, isSaving }: ZoneFormProps) {
  const form = useForm<ZoneFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: zone?.name || "",
      deliveryFee: zone?.deliveryFee || 0,
      isActive: zone?.isActive ?? true, // O valor padrão é controlado aqui
    },
  });

  const handleFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    form.setValue("deliveryFee", parseFloat(value) || 0);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Bairro</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Aldeota" {...field} disabled={!!zone?.id} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="deliveryFee"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor da Entrega (R$)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.50"
                  placeholder="Ex: 5.00"
                  {...field}
                  onChange={handleFeeChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-3">
              <FormLabel>Ativar entrega neste bairro</FormLabel>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSaving}>
          {isSaving ? "Salvando..." : "Salvar Bairro"}
        </Button>
      </form>
    </Form>
  );
}