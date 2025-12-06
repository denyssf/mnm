"use client"

import { useState } from "react"
import { useForm, useFieldArray, Control } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Plus, Trash2, Pencil, Image as ImageIcon } from "lucide-react"
import { AddonImageUploader } from "./addon-image-uploader" 
import Image from "next/image"
import { ProductFormValues } from "./product-form"

// --- CORREÇÃO APLICADA AQUI: Removido o .nullable() dos campos opcionais ---
const addonSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "O nome é obrigatório"),
  description: z.string().optional(),
  price: z.number().min(0, "O preço não pode ser negativo"),
  weight: z.number().optional(),
  imageUrl: z.string().url("URL inválida").or(z.literal('')).optional(),
});

type AddonFormValues = z.infer<typeof addonSchema>;

interface AddonListProps {
  control: Control<ProductFormValues>;
  groupIndex: number;
}

export function AddonList({ control, groupIndex }: AddonListProps) {
  const [editingAddonIndex, setEditingAddonIndex] = useState<number | null>(null);
  
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: `addonGroups.${groupIndex}.addons`
  });

  const addonForm = useForm<AddonFormValues>({
    resolver: zodResolver(addonSchema),
    defaultValues: { name: "", description: "", price: 0, weight: undefined, imageUrl: "" },
  });

  const handleEdit = (index: number) => {
    setEditingAddonIndex(index);
    addonForm.reset(fields[index]);
  };

  const handleCancelEdit = () => {
    setEditingAddonIndex(null);
    addonForm.reset({ name: "", description: "", price: 0, weight: undefined, imageUrl: "" });
  }

  const onSubmit = (values: AddonFormValues) => {
    if (editingAddonIndex !== null) {
      update(editingAddonIndex, values);
    } else {
      append(values);
    }
    handleCancelEdit();
  };
  
  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  return (
    <div className="space-y-4">
      <h3 className="text-md font-semibold text-muted-foreground">Adicionais</h3>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex justify-between items-center p-2 border rounded-md bg-background">
            <div className="flex items-center gap-2">
              {field.imageUrl ? <Image src={field.imageUrl} alt={field.name} width={24} height={24} className="rounded-sm object-cover"/> : <ImageIcon className="h-4 w-4 text-muted-foreground"/>}
              <span>{field.name} - {formatCurrency(field.price)}</span>
            </div>
            <div className="flex items-center">
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(index)}><Pencil className="h-4 w-4"/></Button>
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => remove(index)}><Trash2 className="h-4 w-4"/></Button>
            </div>
          </div>
        ))}
        {fields.length === 0 && <p className="text-sm text-center text-muted-foreground py-2">Nenhum adicional neste grupo.</p>}
      </div>

      <div className="p-4 border-t mt-4">
        <h4 className="font-medium mb-2 text-sm">{editingAddonIndex !== null ? "Editar Adicional" : "Novo Adicional"}</h4>
        <Form {...addonForm}>
          <div className="space-y-3">
            <FormField control={addonForm.control} name="name" render={({ field }) => (<FormItem><FormControl><Input placeholder="Nome do adicional" {...field} /></FormControl><FormMessage/></FormItem>)} />
            <FormField control={addonForm.control} name="description" render={({ field }) => (<FormItem><FormControl><Input placeholder="Descrição" {...field} value={field.value ?? ''} /></FormControl><FormMessage/></FormItem>)} />
            <div className="grid grid-cols-2 gap-4">
                <FormField control={addonForm.control} name="price" render={({ field }) => (<FormItem><FormControl><Input type="number" step="0.01" placeholder="Preço" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></FormControl><FormMessage/></FormItem>)} />
                <FormField control={addonForm.control} name="weight" render={({ field }) => (<FormItem><FormControl><Input type="number" placeholder="Peso (g)" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} /></FormControl><FormMessage/></FormItem>)} />
            </div>
            <FormField control={addonForm.control} name="imageUrl" render={({ field }) => (<FormItem><FormControl><AddonImageUploader value={field.value} onChange={field.onChange} /></FormControl><FormMessage /></FormItem>)} />
            <div className="flex justify-end gap-2 pt-2">
              {editingAddonIndex !== null && <Button type="button" variant="ghost" onClick={handleCancelEdit}>Cancelar</Button>}
              <Button type="button" onClick={addonForm.handleSubmit(onSubmit)}>
                {editingAddonIndex !== null ? "Salvar" : "Adicionar"}
              </Button>
            </div>
          </div>
        </Form>
      </div>
    </div>
  )
}