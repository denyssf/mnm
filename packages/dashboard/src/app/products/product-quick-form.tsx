"use client"

import { useForm } from "react-hook-form"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
// --- CORREÇÃO Nº 1: Importando o tipo da fonte da verdade ---
import { Product } from "@mnm/types"
import { updateProduct } from "./product-service"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

// --- CORREÇÃO Nº 2: Trocado 'z.coerce.number()' por 'z.number()' ---
const quickFormSchema = z.object({
  name: z.string().min(2, "O nome do produto é obrigatório."),
  description: z.string().optional(),
  price: z.number().min(0, "O preço deve ser positivo"),
})

interface ProductQuickFormProps {
  product: Product
  onSave: () => void
}

export default function ProductQuickForm({ product, onSave }: ProductQuickFormProps) {
  const router = useRouter()

  type ProductQuickFormValues = z.infer<typeof quickFormSchema>

  const form = useForm<ProductQuickFormValues>({
    resolver: zodResolver(quickFormSchema),
    defaultValues: {
      name: product.name || "",
      description: product.description ?? "",
      price: product.price || 0,
    },
  })

  async function onSubmit(values: ProductQuickFormValues) {
    try {
      await updateProduct(product.id, values)
      toast.success("Produto atualizado com sucesso!")
      onSave()
    } catch (error) {
      toast.error("Falha ao atualizar o produto.")
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Produto</FormLabel>
              <FormControl>
                <Input placeholder="Ex: X-Burger" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex: Pão, carne, queijo e salada"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Preço (R$)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Ex: 15.50"
                  {...field}
                  // --- CORREÇÃO Nº 3: Garantindo que o valor é um número ---
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </form>
    </Form>
  )
}