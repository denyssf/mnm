"use client";

import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DiscountType, Product, CreatePromotionDto, UpdatePromotionDto } from "@mnm/types";
import { PromotionsService } from "@/services/promotions.service";
import { getProducts } from "../products/product-service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";

const formSchema = z.object({
  name: z.string().min(2, "O nome da promoção é obrigatório."),
  description: z.string().optional().nullable(),
  discountType: z.nativeEnum(DiscountType),
  discountValue: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? 0 : Number(val)),
    z.number().min(0, "O valor do desconto deve ser positivo.")
  ),
  productIds: z.array(z.string()).min(1, "Selecione pelo menos um produto."),
  isFeatured: z.boolean().catch(false),
  requiresCode: z.boolean().catch(false),
  promoCode: z.string().optional().nullable(),
  startDate: z.date().optional().nullable(),
  endDate: z.date().optional().nullable(),
  usageLimit: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z.number().positive("O limite de usos deve ser maior que zero.").nullable()
  ),
  isFreeShipping: z.boolean().catch(false),
  minSpendForFreeShipping: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z.number().min(0, "O valor mínimo deve ser positivo.").nullable()
  ),
}).refine(
  (data) => !data.requiresCode || (data.requiresCode && data.promoCode && data.promoCode.length > 2),
  {
    message: "O código do cupom é obrigatório e precisa ter pelo menos 3 caracteres.",
    path: ["promoCode"],
  }
);


type PromotionFormValues = z.infer<typeof formSchema>;

export function PromotionForm({ promotionId, onSuccess }: { promotionId: string | null; onSuccess: () => void; }) {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isTimeLimited, setIsTimeLimited] = useState(false);
  const [isUsageLimited, setIsUsageLimited] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const form = useForm<PromotionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '', description: null, discountType: DiscountType.FIXED, discountValue: 0,
        isFeatured: false, requiresCode: false, promoCode: null, startDate: null,
        endDate: null, usageLimit: null, productIds: [],
        isFreeShipping: false, minSpendForFreeShipping: null,
    },
  });

  const requiresCode = form.watch('requiresCode');
  const isFeatured = form.watch('isFeatured');
  const isFreeShipping = form.watch('isFreeShipping');

  useEffect(() => {
    getProducts().then(setAllProducts);
  }, []);

  useEffect(() => {
    if (promotionId) {
      setIsLoading(true);
      PromotionsService.findOne(promotionId).then((promo) => {
        if (promo) {
          form.reset({
            ...promo,
            description: promo.description ?? null,
            promoCode: promo.promoCode ?? null,
            usageLimit: promo.usageLimit ?? null,
            startDate: promo.startDate ? new Date(promo.startDate) : null,
            endDate: promo.endDate ? new Date(promo.endDate) : null,
            productIds: promo.products.map(p => p.id),
            minSpendForFreeShipping: promo.minSpendForFreeShipping ?? null,
          });
          setIsTimeLimited(!!promo.startDate);
          setIsUsageLimited(!!(promo.usageLimit && promo.usageLimit > 0));
        }
      }).finally(() => setIsLoading(false));
    } else {
      form.reset({
        name: '', description: null, discountType: DiscountType.FIXED, discountValue: 0,
        isFeatured: false, requiresCode: false, promoCode: null, startDate: null,
        endDate: null, usageLimit: null, productIds: [],
        isFreeShipping: false, minSpendForFreeShipping: null,
      });
      setIsLoading(false);
    }
  }, [promotionId, form]);
  
  const selectedProducts = useMemo(() => {
    const selectedIds = form.watch('productIds');
    return allProducts.filter(p => selectedIds?.includes(p.id));
  }, [allProducts, form.watch('productIds')]);

  const handleSubmit = async (values: PromotionFormValues) => {
    const dataToSubmit: any = { ...values };
    if (!isTimeLimited) {
        dataToSubmit.startDate = null;
        dataToSubmit.endDate = null;
    }
    if (!isUsageLimited || !dataToSubmit.usageLimit || dataToSubmit.usageLimit <= 0) {
        dataToSubmit.usageLimit = null;
    }
    if (!isFreeShipping) {
        dataToSubmit.minSpendForFreeShipping = null;
    }
    
    try {
      if (promotionId) {
        await PromotionsService.update(promotionId, dataToSubmit as UpdatePromotionDto);
        toast.success("Promoção atualizada com sucesso!");
      } else {
        await PromotionsService.create(dataToSubmit as CreatePromotionDto);
        toast.success("Promoção criada com sucesso!");
      }
      onSuccess();
    } catch (error) {
       toast.error("Falha ao salvar a promoção.");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin"/></div>
  }

  return (
    <Card>
      <CardHeader><CardTitle>{promotionId ? 'Editar Promoção' : 'Criar Nova Promoção'}</CardTitle></CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="name" render={({ field }) => (<FormItem><Label>Nome da Promoção</Label><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="description" render={({ field }) => (<FormItem><Label>Descrição (opcional)</Label><FormControl><Textarea {...field} value={field.value ?? ""} /></FormControl><FormMessage /></FormItem>)}/>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="discountType" render={({ field }) => (<FormItem><Label>Tipo de Desconto</Label><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value={DiscountType.FIXED}>Valor Fixo (R$)</SelectItem><SelectItem value={DiscountType.PERCENTAGE}>Porcentagem (%)</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
              <FormField control={form.control} name="discountValue" render={({ field }) => (<FormItem><Label>Valor do Desconto</Label><FormControl><Input type="number" step="0.01" min="0" {...field} /></FormControl><FormMessage /></FormItem>)}/>
            </div>
            
            <FormField control={form.control} name="productIds" render={({ field }) => (
                <FormItem>
                    <div className="flex justify-between items-center mb-2">
                        <Label>Produtos na Promoção</Label>
                        <div className="flex gap-2">
                            <Button type="button" variant="secondary" size="sm" onClick={() => field.onChange(allProducts.map(p => p.id))}>Todos</Button>
                            <Button type="button" variant="secondary" size="sm" onClick={() => field.onChange([])}>Limpar</Button>
                        </div>
                    </div>
                    <Popover><PopoverTrigger asChild><FormControl><Button variant="outline" role="combobox" className="w-full justify-between h-auto min-h-10"><div className="flex flex-wrap gap-1">{selectedProducts.length > 0 ? selectedProducts.map(p => <Badge key={p.id}>{p.name}</Badge>) : "Selecione os produtos..."}</div><ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-[--radix-popover-trigger-width] p-0"><Command><CommandInput placeholder="Buscar produto..." /><CommandList><CommandEmpty>Nenhum produto encontrado.</CommandEmpty><CommandGroup>{allProducts.map((product) => (<CommandItem key={product.id} onSelect={() => {const currentIds = field.value || []; const newIds = currentIds.includes(product.id) ? currentIds.filter(id => id !== product.id) : [...currentIds, product.id]; field.onChange(newIds);}}><Check className={`mr-2 h-4 w-4 ${field.value?.includes(product.id) ? "opacity-100" : "opacity-0"}`} />{product.name}</CommandItem>))}</CommandGroup></CommandList></Command></PopoverContent></Popover>
                    <FormMessage />
                </FormItem>
            )}/>

            <div className="flex flex-wrap items-center gap-8">
              <FormField control={form.control} name="isFeatured" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Switch checked={field.value} onCheckedChange={(checked) => {field.onChange(checked); if(checked) form.setValue('requiresCode', false);}} disabled={requiresCode}/></FormControl><Label>Marcar como Destaque</Label></FormItem>)}/>
              <FormField control={form.control} name="requiresCode" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Switch checked={field.value} onCheckedChange={(checked) => {field.onChange(checked); if(checked) form.setValue('isFeatured', false);}} disabled={isFeatured}/></FormControl><Label>Precisa de Código (Cupom)</Label></FormItem>)}/>
            </div>
            {requiresCode && (<FormField control={form.control} name="promoCode" render={({ field }) => (<FormItem><Label>Código do Cupom</Label><FormControl><Input {...field} value={field.value ?? ''}/></FormControl><FormMessage /></FormItem>)}/>)}
            
            <div className="space-y-4 pt-4 border-t">
              <FormField control={form.control} name="isFreeShipping" render={({ field }) => (<FormItem className="flex items-center space-x-2"><FormControl><Switch checked={field.value} onCheckedChange={field.onChange}/></FormControl><Label>Frete Grátis</Label></FormItem>)}/>
              {isFreeShipping && (
                <div className="pl-6 border-l-2 ml-2">
                  <FormField control={form.control} name="minSpendForFreeShipping" render={({ field }) => (<FormItem><Label>Valor Mínimo do Pedido (opcional)</Label><FormControl><Input type="number" min="0" step="0.01" {...field} value={field.value ?? ''} placeholder="R$ 0,00 (sem valor mínimo)"/></FormControl><FormMessage /></FormItem>)}/>
                </div>
              )}
            </div>

            <div className="space-y-4 border-t pt-4">
                <div className="flex items-center space-x-2"><Switch id="isTimeLimited" checked={isTimeLimited} onCheckedChange={setIsTimeLimited} /><Label htmlFor="isTimeLimited">Definir Período de Validade</Label></div>
                {isTimeLimited && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-6 border-l-2 ml-2">
                        <FormField control={form.control} name="startDate" render={({ field }) => (<FormItem><Label>Data de Início</Label><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className="w-full justify-start text-left font-normal">{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)}/>
                        <FormField control={form.control} name="endDate" render={({ field }) => (<FormItem><Label>Data de Fim</Label><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className="w-full justify-start text-left font-normal">{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>)}/>
                    </div>
                )}
            </div>
            <div className="space-y-2 border-t pt-4">
                <div className="flex items-center space-x-2"><Switch id="isUsageLimited" checked={isUsageLimited} onCheckedChange={setIsUsageLimited} /><Label htmlFor="isUsageLimited">Definir Limite de Usos</Label></div>
                {isUsageLimited && (<div className="pl-6 border-l-2 ml-2"><FormField control={form.control} name="usageLimit" render={({ field }) => (<FormItem><Label>Quantidade Máxima de Usos</Label><FormControl><Input type="number" min="1" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)}/></div>)}
            </div>
            <div className="flex justify-end">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? 'Salvando...' : (promotionId ? 'Salvar Alterações' : 'Criar Promoção')}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}