"use client";

import { useCart, CartItem } from "@/context/cart-provider";
import { Button } from "@/components/ui/button";
import { SheetContent, SheetHeader, SheetTitle, SheetTrigger, Sheet } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";
import { X, Pencil, TicketPercent, Loader2, ShoppingCart } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ReviewOrderModal, ReviewDetails } from "./review-order-modal";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Checkout } from "./checkout";
import { cn } from "@/lib/utils"; // <-- 1. Importa a função `cn`

const DEFAULT_IMAGE_URL = 'http://127.0.0.1:3001/uploads/item_sem_imagem.png';

export function CartSheet({ onEditItem }: { onEditItem: (cartItemId: string, productId: string) => void; }) {
  const { items, removeFromCart, subtotal, discountAmount, total, appliedPromotion, applyPromoCode, removePromoCode, isLoading, getCartItemCount, clearCart } = useCart();
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [isReviewOpen, setReviewOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [reviewDetails, setReviewDetails] = useState<ReviewDetails | null>(null);

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => { setIsMounted(true); }, []);
  const itemCount = getCartItemCount();

  const handleApplyCode = async () => {
    if (!promoCodeInput) return;
    const success = await applyPromoCode(promoCodeInput);
    if (success) setPromoCodeInput("");
  };

  const handleConfirmReview = (details: ReviewDetails) => {
    setReviewDetails(details);
    setReviewOpen(false);
    setCheckoutOpen(true);
  };
  
  const handleCheckoutSuccess = () => {
    setCheckoutOpen(false);
    clearCart();
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  
  const calculateLineItemTotal = (item: CartItem) => {
    const addonsTotal = item.selectedAddons.reduce((sum, addon) => sum + addon.price * addon.quantity, 0);
    return (item.price + addonsTotal) * item.quantity;
  };

  return (
    <>
      <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>
          {/* 2. Adiciona as classes de cor ao botão */}
          <Button variant="outline" size="icon" className={cn("relative", "bg-slate-100 dark:bg-zinc-800")}>
            <ShoppingCart className="h-5 w-5" />
            {isMounted && itemCount > 0 && (
              <Badge variant="destructive" className="absolute -right-2 -top-2 h-5 w-5 justify-center p-1 text-xs">
                {itemCount}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="flex flex-col w-full sm:max-w-md">
          <SheetHeader><SheetTitle>Sua Sacola</SheetTitle></SheetHeader>
          <Separator />
          <ScrollArea className="flex-grow pr-4">
            {items.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Sua sacola está vazia.</p>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.cartItemId} className="flex items-start gap-4 py-2 border-b last:border-b-0">
                    <div className="relative w-16 h-16 shrink-0 rounded-md overflow-hidden">
                      <Image src={item.imageUrl || DEFAULT_IMAGE_URL} alt={item.name} fill className="object-cover" onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE_URL }}/>
                    </div>
                    <div className="flex-grow">
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qtde: {item.quantity}</p>
                      {item.selectedAddons.length > 0 && (
                        <ul className="text-xs text-muted-foreground list-disc pl-4 mt-1">
                          {item.selectedAddons.map(addon => (<li key={addon.id}>{addon.name} x{addon.quantity} (+{formatCurrency(addon.price * addon.quantity)})</li>))}
                        </ul>
                      )}
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="font-semibold text-sm">{formatCurrency(calculateLineItemTotal(item))}</span>
                      <div className="flex gap-1 mt-2">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => { setSheetOpen(false); onEditItem(item.cartItemId, item.id); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(item.cartItemId)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          <div className="border-t pt-4 space-y-4">
            {!appliedPromotion && (
                <div className="flex gap-2">
                    <Input placeholder="Código do cupom" value={promoCodeInput} onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())} disabled={isLoading}/>
                    <Button onClick={handleApplyCode} disabled={!promoCodeInput || isLoading}>
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Aplicar'}
                    </Button>
                </div>
            )}
            <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                {discountAmount > 0 && (
                    <div className="flex justify-between items-center text-green-600">
                        <div className="flex items-center gap-2">
                            <TicketPercent className="h-4 w-4" />
                            <span>Descontos</span>
                            {appliedPromotion && (<Badge variant="secondary" className="flex gap-2">{appliedPromotion.promoCode}<button onClick={removePromoCode} className="hover:text-destructive"><X className="h-3 w-3"/></button></Badge>)}
                        </div>
                        <span>- {formatCurrency(discountAmount)}</span>
                    </div>
                )}
            </div>
            <Separator />
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <Button onClick={() => setReviewOpen(true)} className="w-full" size="lg" disabled={items.length === 0}>
              Revisar Pedido
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <ReviewOrderModal isOpen={isReviewOpen} onOpenChange={setReviewOpen} onConfirm={handleConfirmReview} />
      
      <Dialog open={isCheckoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Endereço e Contato</DialogTitle>
            <DialogDescription>
              Preencha seus dados para concluir a compra.
            </DialogDescription>
          </DialogHeader>
          <Checkout onOrderSuccess={handleCheckoutSuccess} reviewDetails={reviewDetails}/>
        </DialogContent>
      </Dialog>
    </>
  );
}