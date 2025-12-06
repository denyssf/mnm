"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useCart } from "@/context/cart-provider";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { getActiveDeliveryZones } from "@/services/delivery-zone-service";
import { DeliveryZone, DeliveryType } from "@mnm/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, TicketPercent } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ReviewDetails } from "./review-order-modal";

// O schema agora é uma função para podermos torná-lo dinâmico
const createFormSchema = (isPickup: boolean) => z.object({
  customerName: z.string().min(2, { message: "Seu nome precisa ter pelo menos 2 caracteres." }),
  customerPhone: z.string().min(10, { message: "Por favor, insira um número de telefone válido." }),
  // Campos de endereço agora são opcionais no schema base
  deliveryAddress: z.string().optional(),
  deliveryZoneId: z.string().optional(),
  customNeighborhood: z.string().optional(),
}).refine(data => {
    // Validação de endereço só se aplica se NÃO for retirada
    if (!isPickup) {
        if (!data.deliveryAddress || data.deliveryAddress.length < 5) return false;
        if (!data.deliveryZoneId) return false;
        if (data.deliveryZoneId === 'other') {
            return !!data.customNeighborhood && data.customNeighborhood.length > 2;
        }
    }
    return true;
}, {
    message: "Por favor, preencha os dados de entrega corretamente.",
    path: ["deliveryAddress"], // Mostra o erro no campo de endereço
});

interface CheckoutProps {
  onOrderSuccess: () => void;
  reviewDetails: ReviewDetails | null;
}

export function Checkout({ onOrderSuccess, reviewDetails }: CheckoutProps) {
  const { items, subtotal, discountAmount, clearCart, appliedPromotion } = useCart();

  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [showCustomZoneInput, setShowCustomZoneInput] = useState(false);
  
  const isPickup = reviewDetails?.deliveryType === 'PICKUP';
  const formSchema = createFormSchema(isPickup);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { customerName: "", customerPhone: "", deliveryAddress: "", deliveryZoneId: "", customNeighborhood: "" },
  });

  const selectedZoneId = form.watch("deliveryZoneId");
  const finalTotal = subtotal - discountAmount + deliveryFee;

  useEffect(() => {
    if (!isPickup) {
        getActiveDeliveryZones().then(setZones);
    }
  }, [isPickup]);
  
  useEffect(() => {
    if (isPickup) {
      setDeliveryFee(0);
      setShowCustomZoneInput(false);
      return;
    }

    if (selectedZoneId === 'other') {
      setShowCustomZoneInput(true);
      setDeliveryFee(0);
    } else {
      setShowCustomZoneInput(false);
      const selectedZone = zones.find(z => z.id === selectedZoneId);
      setDeliveryFee(selectedZone?.deliveryFee || 0);
    }
  }, [selectedZoneId, zones, isPickup]);


  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!reviewDetails) {
        toast.error("Detalhes do pedido não encontrados. Tente novamente.");
        return;
    }

    let unlistedNeighborhoodNote: string | null = null;
    let finalNotes = reviewDetails.deliveryType === 'PICKUP' ? "PEDIDO PARA RETIRADA NA LOJA." : "";
    
    if (values.deliveryZoneId === 'other' && !isPickup) {
      unlistedNeighborhoodNote = `BAIRRO NÃO CADASTRADO: ${values.customNeighborhood}. Aguardando confirmação e valor da taxa.`;
      finalNotes = unlistedNeighborhoodNote;
    }

    const orderPayload = {
      ...reviewDetails,
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      deliveryAddress: isPickup ? "" : values.deliveryAddress,
      items: items.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        addons: item.selectedAddons.map(addon => ({ addonId: addon.id, quantity: addon.quantity })),
        notes: item.notes,
      })),
      deliveryZoneId: isPickup || values.deliveryZoneId === 'other' ? undefined : values.deliveryZoneId,
      discountAmount: discountAmount,
      notes: finalNotes,
      promotionId: appliedPromotion?.id
    };

    try {
       const response = await fetch('http://localhost:3001/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Falha ao enviar o pedido');
      }

      toast.success('Pedido enviado com sucesso!');
      onOrderSuccess();
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Ocorreu um erro ao enviar seu pedido.');
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="customerName" render={({ field }) => ( <FormItem> <FormLabel>Seu Nome</FormLabel> <FormControl><Input placeholder="Digite seu nome completo" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
        <FormField control={form.control} name="customerPhone" render={({ field }) => ( <FormItem> <FormLabel>Seu WhatsApp</FormLabel> <FormControl><Input placeholder="Ex: 85912345678" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
        
        {!isPickup && (
          <>
            <FormField control={form.control} name="deliveryAddress" render={({ field }) => ( <FormItem> <FormLabel>Endereço de Entrega</FormLabel> <FormControl><Input placeholder="Rua, Número, Bairro, Ponto de Referência" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
            <FormField
                control={form.control}
                name="deliveryZoneId"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Bairro</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione seu bairro para entrega" />
                          </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                          {zones.map(zone => (
                              <SelectItem key={zone.id} value={zone.id}>
                                  {zone.name} (+{formatCurrency(zone.deliveryFee)})
                              </SelectItem>
                          ))}
                          <SelectItem value="other">Outro bairro (não listado)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
          </>
        )}

        {showCustomZoneInput && !isPickup ? (
          <div className="space-y-2 animate-in fade-in-50">
            <FormField
              control={form.control}
              name="customNeighborhood"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Digite o nome do seu bairro" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Alert variant="destructive">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Atenção!</AlertTitle>
              <AlertDescription>
                O restaurante não tem entrega padrão para este bairro. Aguarde para saber o valor e se o pedido será aceito.
              </AlertDescription>
            </Alert>
          </div>
        ) : null}
        
        <Separator className="my-4"/>

        <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span> <span>{formatCurrency(subtotal)}</span></div>
            {discountAmount > 0 && (
                 <div className="flex justify-between text-green-600">
                    <div className="flex items-center gap-2">
                        <TicketPercent className="h-4 w-4" />
                        <span>Descontos</span>
                    </div>
                    <span>- {formatCurrency(discountAmount)}</span>
                </div>
            )}
            {!isPickup && (<div className="flex justify-between"><span>Taxa de Entrega</span> <span>{formatCurrency(deliveryFee)}</span></div>)}
            <div className="flex justify-between font-bold text-lg"><span>Total a Pagar</span> <span>{formatCurrency(finalTotal)}</span></div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Enviando...' : 'Confirmar e Enviar Pedido'}
        </Button>
      </form>
    </Form>
  );
}