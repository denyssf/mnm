"use client"

import { useEffect, useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { getCategories } from "../categories/category-service"
import { ImageUploader } from "./image-uploader"
import { AddonManager } from "./addon-manager"
import { Product, Category, ProductionType, StockPortionWithItem } from "@mnm/types";
import { createProduct, updateProduct, uploadProductImage } from "./product-service"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ComponentsManager } from "./components-manager"

const addonSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "O nome é obrigatório."),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "O preço não pode ser negativo."),
  weight: z.coerce.number().optional(),
  imageUrl: z.string().url("URL inválida.").optional().or(z.literal('')),
});

const addonGroupSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "O nome do grupo é obrigatório."),
  required: z.boolean().catch(false),
  minQuantity: z.coerce.number().min(0),
  maxQuantity: z.coerce.number().min(1, "A quantidade máxima deve ser pelo menos 1."),
  addons: z.array(addonSchema).min(1, "É necessário adicionar pelo menos um item a este grupo."),
});

const componentSchema = z.object({
    stockPortionId: z.string().uuid("ID da porção de estoque inválido."),
});

const formSchema = z.object({
  name: z.string().min(2, "O nome do produto é obrigatório."),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "O preço deve ser positivo."),
  categoryId: z.string().min(1, "A categoria é obrigatória."),
  weight: z.coerce.number().optional(),
  serves: z.coerce.number().optional(),
  productionType: z.nativeEnum(ProductionType).optional(),
  isNew: z.boolean().optional(),
  addonGroups: z.array(addonGroupSchema).optional(),
  components: z.array(componentSchema).optional(),
  imageUrl: z.string().optional(),
});

type ProductComponentData = {
  stockPortionId: string;
  stockPortion: StockPortionWithItem;
};

interface ProductFormProps {
  product?: (Product & { 
    addonGroups?: any[], 
    markedAsNewAt?: Date | null,
    components?: ProductComponentData[] 
  }) | null
}

export type ProductFormValues = z.infer<typeof formSchema>

export default function ProductForm({ product }: ProductFormProps) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const isEditMode = !!product?.id

  const fetchAndSetCategories = async () => {
    const cats = await getCategories();
    setCategories(cats);
  };

  useEffect(() => {
    fetchAndSetCategories();
  }, [])

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: product?.name || "",
      description: product?.description ?? "",
      price: product?.price || 0,
      categoryId: product?.categoryId || "",
      weight: product?.weight ?? undefined,
      serves: product?.serves ?? undefined,
      productionType: product?.productionType ?? undefined,
      isNew: !!product?.markedAsNewAt,
      addonGroups: product?.addonGroups || [],
      imageUrl: product?.imageUrl || "",
      components: product?.components?.map(c => ({
        stockPortionId: c.stockPortionId,
      })) || [],
    },
  })

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "addonGroups",
  })

  const onValidationErrors = (errors: any) => {
    console.error("Erros de validação do formulário:", errors);
    toast.error("Verifique os campos do formulário. Há dados inválidos ou faltando.");
  };

  const onSubmit = async (values: ProductFormValues) => {
    console.log("onSubmit disparado. Valores do formulário:", values);
    try {
      const payload: any = {
        ...values,
        markedAsNewAt: values.isNew ? new Date() : null,
      };
      delete payload.isNew;
      delete payload.imageUrl;

      if (isEditMode && product) {
        if (imageFile) {
          await uploadProductImage(product.id, imageFile);
        }
        await updateProduct(product.id, payload);
        toast.success("Produto e componentes atualizados com sucesso!");
        router.refresh();
      } else {
        // Remove os campos que não devem ser enviados na criação
        delete payload.weight;
        delete payload.serves;
        
        const newProduct = await createProduct(payload);
        if (imageFile) {
          await uploadProductImage(newProduct.id, imageFile);
        }
        toast.success("Produto criado! Agora adicione os sub-produtos e componentes.");
        router.push(`/products/${newProduct.id}/edit`);
      }
    } catch (error) {
      console.error("Erro capturado no onSubmit:", error);
      toast.error("Falha ao salvar o produto. Verifique o console para mais detalhes.");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onValidationErrors)} className="space-y-8">
        <div className="space-y-8">
          <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
            <AccordionItem value="item-1" className="border rounded-lg bg-card shadow">
              <AccordionTrigger className="p-6 text-lg font-medium"> Informações do Produto </AccordionTrigger>
              <AccordionContent>
                <div className="p-6 pt-0 space-y-6">
                  <FormItem>
                    <FormLabel>Foto do Produto</FormLabel>
                    <FormControl><ImageUploader initialImageUrl={product?.imageUrl} onFileChange={setImageFile} /></FormControl>
                  </FormItem>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Nome do Produto</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="categoryId" render={({ field }) => (<FormItem><FormLabel>Categoria</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl><SelectContent>{categories.map((c) => (<SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="productionType" render={({ field }) => (<FormItem><FormLabel>Tipo de Produção</FormLabel><Select onValueChange={field.onChange} value={field.value ?? undefined}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent><SelectItem value="VEGAN">Vegano</SelectItem><SelectItem value="NATURAL">Natural</SelectItem><SelectItem value="VEGETARIAN">Vegetariano</SelectItem><SelectItem value="SEMI_PROCESSED">Semi-processado</SelectItem><SelectItem value="PROCESSED">Processado</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <FormField control={form.control} name="weight" render={({ field }) => (<FormItem><FormLabel>Peso (g)</FormLabel><FormControl><Input type="number" min="0" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="serves" render={({ field }) => (<FormItem><FormLabel>Serve (pessoas)</FormLabel><FormControl><Input type="number" min="0" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}/></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="price" render={({ field }) => (<FormItem><FormLabel>Preço (R$)</FormLabel><FormControl><Input type="number" min="0" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></FormControl><FormMessage /></FormItem>)}/>
                    <FormField control={form.control} name="isNew" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm"><FormLabel>Definir como novo</FormLabel><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)}/>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Descrição</FormLabel><FormControl><Textarea className="min-h-[150px]" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)}/>
                    <ComponentsManager control={form.control}/>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          
          {isEditMode && (
            <div className="p-6 border rounded-lg bg-card shadow">
              <h3 className="text-lg font-medium mb-4">Sub-Produtos / Adicionais</h3>
              <AddonManager control={form.control} groups={fields} append={append} remove={remove} update={update}/>
            </div>
          )}
        </div>
        <div className="flex justify-end mt-8">
            <Button type="submit" disabled={form.formState.isSubmitting} size="lg">
              {form.formState.isSubmitting ? "Salvando..." : (isEditMode ? "Salvar Alterações" : "Salvar e Continuar")}
            </Button>
        </div>
      </form>
    </Form>
  )
}