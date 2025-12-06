"use client";

import { useState } from "react";
import { useCart } from "@/context/cart-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { DeliveryType } from "@mnm/types";

// Definindo um tipo para os detalhes que serão passados adiante
export interface ReviewDetails {
  paymentMethod: string;
  deliveryType: DeliveryType;
  changeFor?: number;
}

interface ReviewOrderModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (details: ReviewDetails) => void;
}

export function ReviewOrderModal({ isOpen, onOpenChange, onConfirm }: ReviewOrderModalProps) {
  const { items, total } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<string | undefined>(undefined);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('DELIVERY');
  const [changeFor, setChangeFor] = useState("");

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  }

  const handleConfirm = () => {
    if (!paymentMethod) {
      toast.warning("Por favor, selecione uma forma de pagamento.");
      return;
    }
    const changeForValue = parseFloat(changeFor);
    if (paymentMethod === 'dinheiro' && (!changeForValue || changeForValue < total)) {
        toast.warning(`O valor para troco deve ser igual ou maior que o total do pedido (${formatCurrency(total)}).`);
        return;
    }
    onConfirm({
        paymentMethod,
        deliveryType,
        changeFor: paymentMethod === 'dinheiro' ? changeForValue : undefined
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md flex flex-col max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Revisar Pedido</DialogTitle>
          <DialogDescription>
            Confira os itens, escolha o tipo de entrega e a forma de pagamento.
          </DialogDescription>
        </DialogHeader>
        
        <Separator />

        <ScrollArea className="flex-grow pr-4 -mr-4">
            <div className="space-y-2">
                {items.map(item => (
                    <div key={item.cartItemId} className="flex justify-between items-center text-sm">
                        <div className="flex-grow">
                            <span className="font-semibold">{item.quantity}x {item.name}</span>
                            {item.selectedAddons.length > 0 && (
                                <ul className="text-xs text-muted-foreground list-disc pl-5">
                                    {item.selectedAddons.map(addon => <li key={addon.id}>{addon.name} x{addon.quantity}</li>)}
                                </ul>
                            )}
                            {item.notes && <p className="text-xs text-muted-foreground">Obs: {item.notes}</p>}
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>
        
        <Separator />

        <div className="space-y-4">
          <p className="font-semibold">Tipo de Entrega</p>
          <RadioGroup value={deliveryType} onValueChange={(value) => setDeliveryType(value as DeliveryType)}>
            <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2"><RadioGroupItem value="DELIVERY" id="delivery" /><Label htmlFor="delivery">Receber em casa</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="PICKUP" id="pickup" /><Label htmlFor="pickup">Pegar na loja</Label></div>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-4">
          <p className="font-semibold">Forma de Pagamento</p>
          <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
            <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2"><RadioGroupItem value="pix" id="pix" /><Label htmlFor="pix">Pix</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="credito" id="credito" /><Label htmlFor="credito">Crédito</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="debito" id="debito" /><Label htmlFor="debito">Débito</Label></div>
                <div className="flex items-center space-x-2"><RadioGroupItem value="dinheiro" id="dinheiro" /><Label htmlFor="dinheiro">Dinheiro</Label></div>
            </div>
          </RadioGroup>

          {paymentMethod === 'dinheiro' && (
            <div className="space-y-2 animate-in fade-in-50">
              <Label htmlFor="changeFor">Troco para quanto?</Label>
              <Input 
                id="changeFor" 
                type="number" 
                min={total}
                placeholder={formatCurrency(total)} 
                value={changeFor}
                onChange={(e) => setChangeFor(e.target.value)}
              />
            </div>
          )}
        </div>
        
        <DialogFooter className="mt-4">
          <div className="w-full space-y-2">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <Button onClick={handleConfirm} className="w-full" size="lg">
              Continuar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}