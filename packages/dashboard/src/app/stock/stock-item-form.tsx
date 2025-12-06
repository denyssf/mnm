"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { StockProductType, StockUnit, Supplier, WeightUnit } from "@prisma/client";
import { CreateStockItemDto, UpdateStockItemDto } from "@mnm/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { createStockItem, updateStockItem, StockItemWithSupplier } from "./stock.service";
import { toast } from "sonner";
import { useEffect, useState, useCallback, useMemo } from "react";
import { getSuppliers } from "./supplier.service";
import { PlusCircle, Calendar as CalendarIcon, Trash2 } from "lucide-react";
import { SupplierForm } from "./supplier-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const portionSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "O nome da porção é obrigatório."),
  quantity: z.coerce.number().min(0.01, "A quantidade deve ser positiva."),
  unit: z.nativeEnum(WeightUnit, { errorMap: () => ({ message: "Selecione uma unidade." }) }),
});

const formSchema = z.object({
  name: z.string().min(2, "O nome do item é obrigatório."),
  productType: z.nativeEnum(StockProductType),
  quantity: z.coerce.number().min(0, "A quantidade não pode ser negativa."),
  unit: z.nativeEnum(StockUnit, { errorMap: () => ({ message: "Selecione uma unidade válida." }) }),
  totalValue: z.coerce.number().min(0, "O valor total não pode ser negativo."),
  supplierId: z.string().uuid("Selecione um fornecedor válido."),
  isNonPerishable: z.boolean().optional(),
  expiryDate: z.date().optional().nullable(),
  minQuantityAlert: z.coerce.number().optional().nullable(),
  minExpiryAlertDays: z.coerce.number().optional().nullable(),
  portions: z.array(portionSchema).optional(),
}).refine((data) => {
    if (data.minQuantityAlert && data.quantity) {
        return data.minQuantityAlert < data.quantity;
    }
    return true;
}, {
    message: "O alerta deve ser menor que a quantidade total.",
    path: ["minQuantityAlert"],
});

type FormValues = z.infer<typeof formSchema>;

interface StockItemFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  itemToEdit: (StockItemWithSupplier & { portions?: any[] }) | null;
}

const unitMap: Partial<Record<StockProductType, StockUnit[]>> = {
    BEBIDAS: [StockUnit.L, StockUnit.ML, StockUnit.UN],
    SUCOS_PRONTOS: [StockUnit.L, StockUnit.ML, StockUnit.UN],
    CARNES: [StockUnit.KG, StockUnit.G, StockUnit.UN],
    FRUTAS: [StockUnit.KG, StockUnit.G, StockUnit.UN],
    VERDURAS: [StockUnit.KG, StockUnit.G, StockUnit.UN],
    LEGUMES: [StockUnit.KG, StockUnit.G, StockUnit.UN],
    OLEOS_E_GORDURAS: [StockUnit.L, StockUnit.ML, StockUnit.KG, StockUnit.G],
    LEITE_E_DERIVADOS: [StockUnit.L, StockUnit.ML, StockUnit.KG, StockUnit.G, StockUnit.UN],
    MOLHOS_PRONTOS: [StockUnit.L, StockUnit.ML, StockUnit.KG, StockUnit.G],
};
const allUnits = Object.values(StockUnit);

export function StockItemForm({ isOpen, onOpenChange, onSuccess, itemToEdit }: StockItemFormProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);
  const [isAlertActive, setIsAlertActive] = useState(false);
  const [isExpiryAlertActive, setIsExpiryAlertActive] = useState(false);
  const isEditMode = !!itemToEdit;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      productType: StockProductType.CEREAIS,
      quantity: 0,
      unit: StockUnit.UN,
      totalValue: 0,
      supplierId: "",
      isNonPerishable: false,
      expiryDate: null,
      minQuantityAlert: null,
      minExpiryAlertDays: null,
      portions: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "portions",
  });

  const productType = form.watch('productType');
  const availableUnits = useMemo(() => unitMap[productType] || allUnits, [productType]);
  const currentUnit = form.watch('unit');

  useEffect(() => {
    if (productType && !availableUnits.includes(currentUnit)) {
      form.setValue('unit', '' as any, { shouldValidate: false });
    }
  }, [productType, availableUnits, currentUnit, form]);

  const isNonPerishable = form.watch('isNonPerishable');

  useEffect(() => {
    if (isNonPerishable) {
      form.setValue('expiryDate', null);
      setIsExpiryAlertActive(false);
    }
  }, [isNonPerishable, form]);
  
  const fetchSuppliers = useCallback(async () => {
    getSuppliers().then(setSuppliers).catch(() => toast.error("Falha ao carregar fornecedores."));
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchSuppliers();
      if (itemToEdit) {
        form.reset({
          ...itemToEdit,
          expiryDate: itemToEdit.expiryDate ? new Date(itemToEdit.expiryDate) : null,
          portions: itemToEdit.portions || [],
        });
        setIsAlertActive(!!itemToEdit.minQuantityAlert);
        setIsExpiryAlertActive(!!itemToEdit.minExpiryAlertDays);
      } else {
        form.reset({
          name: "", productType: StockProductType.CEREAIS, quantity: 0,
          unit: StockUnit.UN, totalValue: 0, supplierId: "", isNonPerishable: false,
          expiryDate: null, minQuantityAlert: null, minExpiryAlertDays: null,
          portions: [],
        });
        setIsAlertActive(false);
        setIsExpiryAlertActive(false);
      }
    }
  }, [isOpen, itemToEdit, form, fetchSuppliers]);

  const handleSupplierSuccess = (newSupplier: Supplier) => {
    fetchSuppliers().then(() => {
        form.setValue('supplierId', newSupplier.id);
        setIsSupplierFormOpen(false);
    });
  };

  const handleSubmit = async (values: FormValues) => {
    try {
      const payload = {
          ...values,
          minQuantityAlert: isAlertActive ? values.minQuantityAlert : null,
          minExpiryAlertDays: isExpiryAlertActive ? values.minExpiryAlertDays : null,
      }

      if (isEditMode) {
        await updateStockItem(itemToEdit.id, payload as UpdateStockItemDto);
        toast.success("Item atualizado com sucesso!");
      } else {
        await createStockItem(payload as CreateStockItemDto);
        toast.success("Item adicionado ao estoque!");
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro desconhecido.");
    }
  };
  
  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditMode ? 'Editar Item do Estoque' : 'Adicionar Novo Item ao Estoque'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 pt-4">
              <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nome do Item</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="productType" render={({ field }) => ( <FormItem><FormLabel>Tipo de Produto</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..."/></SelectTrigger></FormControl><SelectContent> {Object.values(StockProductType).map(type => <SelectItem key={type} value={type}>{type.replace(/_/g, ' ')}</SelectItem>)} </SelectContent></Select><FormMessage /></FormItem> )}/>
              <div className="grid grid-cols-[1fr_auto] gap-4">
                <FormField control={form.control} name="quantity" render={({ field }) => ( <FormItem><FormLabel>Quantidade Total em Estoque</FormLabel><FormControl><Input type="number" step="any" {...field} disabled={isEditMode} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="unit" render={({ field }) => ( <FormItem className="w-[120px]"><FormLabel>Unidade</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="..."/></SelectTrigger></FormControl><SelectContent> {availableUnits.map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)} </SelectContent></Select><FormMessage /></FormItem> )}/>
              </div>
              <FormField control={form.control} name="totalValue" render={({ field }) => ( <FormItem><FormLabel>Valor Total (Custo)</FormLabel><FormControl><Input type="number" step="0.01" {...field} disabled={isEditMode} /></FormControl><FormMessage /></FormItem> )}/>
              <FormField control={form.control} name="supplierId" render={({ field }) => ( <FormItem><FormLabel>Fornecedor</FormLabel><div className="flex gap-2"><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..."/></SelectTrigger></FormControl><SelectContent> {suppliers.map(supplier => <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>)} </SelectContent></Select><Button type="button" variant="outline" size="icon" onClick={() => setIsSupplierFormOpen(true)}><PlusCircle className="h-4 w-4"/></Button></div><FormMessage /></FormItem> )}/>
              
              <div className="space-y-4 rounded-md border p-4">
                <Label>Porções de Venda (Receitas)</Label>
                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2 p-2 rounded-md bg-muted/50">
                      <FormField control={form.control} name={`portions.${index}.name`} render={({ field }) => ( <FormItem className="flex-1"><FormControl><Input placeholder="Nome da porção (Ex: Uso Pizza)" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={form.control} name={`portions.${index}.quantity`} render={({ field }) => ( <FormItem className="w-24"><FormControl><Input type="number" min="0" step="any" placeholder="Qtd" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                      <FormField control={form.control} name={`portions.${index}.unit`} render={({ field }) => ( <FormItem className="w-24"><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent> {Object.values(WeightUnit).map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)} </SelectContent></Select><FormMessage /></FormItem> )}/>
                      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4"/></Button>
                    </div>
                  ))}
                </div>
                 <Button type="button" variant="outline" className="w-full" onClick={() => append({ name: "", quantity: 0, unit: WeightUnit.G })}>
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Adicionar Porção
                </Button>
              </div>

              <div className="space-y-4 rounded-md border p-4">
                 <FormField control={form.control} name="isNonPerishable" render={({ field }) => (<FormItem className="flex flex-row items-center space-x-2 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><FormLabel>Produto não perecível</FormLabel></FormItem>)}/>
                 <FormField control={form.control} name="expiryDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Validade</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")} disabled={!!isNonPerishable} > {field.value ? ( format(field.value, "PPP", { locale: ptBR }) ) : ( <span>Escolha uma data</span> )} <CalendarIcon className="ml-auto h-4 w-4 opacity-50" /> </Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} disabled={(date) => date < new Date() || !!isNonPerishable} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)}/>
              </div>
              <div className="space-y-4 rounded-md border p-4">
                <div className="flex items-center space-x-2"><Switch id="isAlertActive" checked={isAlertActive} onCheckedChange={setIsAlertActive} /><Label htmlFor="isAlertActive">Ativar alerta de quantidade mínima</Label></div>
                {isAlertActive && (<FormField control={form.control} name="minQuantityAlert" render={({ field }) => (<FormItem><FormLabel>Alertar quando a quantidade for menor que:</FormLabel><FormControl><Input type="number" min="0" step="any" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)}/> )}
              </div>
              <div className="space-y-4 rounded-md border p-4">
                <div className="flex items-center space-x-2"><Switch id="isExpiryAlertActive" checked={isExpiryAlertActive} onCheckedChange={setIsExpiryAlertActive} disabled={!!isNonPerishable}/><Label htmlFor="isExpiryAlertActive" className={cn(isNonPerishable && "text-muted-foreground")}>Ativar alerta de validade mínima</Label></div>
                {isExpiryAlertActive && !isNonPerishable && (<FormField control={form.control} name="minExpiryAlertDays" render={({ field }) => (<FormItem><FormLabel>Alertar com (dias de antecedência):</FormLabel><FormControl><Input type="number" min="0" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)}/> )}
              </div>

              <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting ? 'Salvando...' : 'Salvar'}
                  </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <Dialog open={isSupplierFormOpen} onOpenChange={setIsSupplierFormOpen}>
        <DialogContent>
            <DialogHeader><DialogTitle>Cadastrar Novo Fornecedor</DialogTitle></DialogHeader>
            <SupplierForm onSuccess={handleSupplierSuccess} onCancel={() => setIsSupplierFormOpen(false)}/>
        </DialogContent>
      </Dialog>
    </>
  )
}