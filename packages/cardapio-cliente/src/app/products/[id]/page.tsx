"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/cart-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Product, Addon, AddonGroup, Promotion, DiscountType, Prisma } from "@mnm/types";
import { ArrowLeft, Users, Weight, Minus, Plus, Tag } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type ProductWithDetails = Prisma.ProductGetPayload<{
  include: {
    promotions: true,
    addonGroups: {
      include: {
        addons: true
      }
    }
  }
}>;

interface SelectedAddon {
  id: string;
  quantity: number;
}

const DEFAULT_IMAGE_URL = 'http://127.0.0.1:3001/uploads/item_sem_imagem.png';

export default function ProductDetailPage() {
  const [product, setProduct] = useState<ProductWithDetails | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, SelectedAddon[]>>({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [itemNotes, setItemNotes] = useState("");
  
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editingCartItemId = searchParams.get('editItemId');
  
  const { items: cartItems, addToCart, updateCartItem } = useCart();
  const id = params.id as string;

  const activePromotion = useMemo(() => product?.promotions?.find(p => !p.requiresCode) || null, [product]);
  
  const getAddonFromProduct = useCallback((addonId: string): Addon | undefined => {
    if (!product) return undefined;
    for (const group of product.addonGroups) {
      const addon = group.addons.find(a => a.id === addonId);
      if (addon) return addon;
    }
    return undefined;
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const basePrice = activePromotion ? (product.price - (product.price * (activePromotion.discountType === DiscountType.PERCENTAGE ? activePromotion.discountValue : 0) / 100) - (activePromotion.discountType === DiscountType.FIXED ? activePromotion.discountValue : 0)) : product.price;
    const addonsTotal = Object.values(selectedAddons).flat().reduce((sum, sel) => {
        const addon = getAddonFromProduct(sel.id);
        return sum + (addon?.price || 0) * sel.quantity;
    }, 0);
    setTotalPrice(Math.max(0, (basePrice + addonsTotal)) * quantity);
  }, [product, selectedAddons, quantity, activePromotion, getAddonFromProduct]);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const response = await fetch(`http://localhost:3001/products/${id}`);
          if (!response.ok) throw new Error("Produto não encontrado");
          const data = await response.json();
          setProduct(data);
          
          if (editingCartItemId) {
            const itemToEdit = cartItems.find(item => item.cartItemId === editingCartItemId);
            if (itemToEdit) {
              setQuantity(itemToEdit.quantity);
              setItemNotes(itemToEdit.notes || '');
              const initialSelections: Record<string, SelectedAddon[]> = {};
              itemToEdit.selectedAddons.forEach(addon => {
                const group = data.addonGroups.find((g: AddonGroup & {addons: Addon[]}) => g.addons.some(a => a.id === addon.id));
                if (group) {
                  if (!initialSelections[group.id]) initialSelections[group.id] = [];
                  initialSelections[group.id].push({ id: addon.id, quantity: addon.quantity });
                }
              });
              setSelectedAddons(initialSelections);
            }
          }
        } catch (error) {
          console.error("Falha ao buscar produto:", error);
          setProduct(null);
        }
      };
      fetchProduct();
    }
  }, [id, editingCartItemId, cartItems]);

  const handleAddonSelection = (groupId: string, addonId: string, action: 'inc' | 'dec') => {
    setSelectedAddons(prev => {
        const group = product!.addonGroups.find(g => g.id === groupId)!;
        const newGroupSelection = prev[groupId] ? [...prev[groupId]] : [];
        const existingAddonIndex = newGroupSelection.findIndex(a => a.id === addonId);
        const existingAddon = existingAddonIndex !== -1 ? newGroupSelection[existingAddonIndex] : null;
        const totalQuantityInGroup = newGroupSelection.reduce((sum, addon) => sum + addon.quantity, 0);

        if (action === 'inc') {
            if (totalQuantityInGroup >= group.maxQuantity) {
                toast.warning(`Máximo de ${group.maxQuantity} item(ns) para este grupo.`);
                return prev;
            }
            if (existingAddon) {
                newGroupSelection[existingAddonIndex] = { ...existingAddon, quantity: existingAddon.quantity + 1 };
            } else {
                newGroupSelection.push({ id: addonId, quantity: 1 });
            }
        } else if (action === 'dec') {
            if (existingAddon) {
                if (existingAddon.quantity > 1) {
                    newGroupSelection[existingAddonIndex] = { ...existingAddon, quantity: existingAddon.quantity - 1 };
                } else {
                    newGroupSelection.splice(existingAddonIndex, 1);
                }
            }
        }
        return { ...prev, [groupId]: newGroupSelection };
    });
  };

  const isAddToCartDisabled = useMemo(() => {
    if (!product) return true;
    for (const group of product.addonGroups) {
      if (group.required) {
        const totalSelectedInGroup = selectedAddons[group.id]?.reduce((sum, addon) => sum + addon.quantity, 0) || 0;
        if (totalSelectedInGroup < group.minQuantity) {
          return true;
        }
      }
    }
    return false;
  }, [product, selectedAddons]);

  const handleAddToCart = () => {
    if (!product) return;

    for (const group of product.addonGroups) {
        if (group.required) {
            const totalSelectedInGroup = selectedAddons[group.id]?.reduce((sum, addon) => sum + addon.quantity, 0) || 0;
            if (totalSelectedInGroup < group.minQuantity) {
                toast.error(`O grupo "${group.name}" é obrigatório.`, {
                    description: `Selecione pelo menos ${group.minQuantity} item(ns).`
                });
                return;
            }
        }
    }
    
    const finalSelectedAddons = Object.values(selectedAddons).flat().map(selected => {
        const addonInfo = getAddonFromProduct(selected.id);
        return {
            id: selected.id, name: addonInfo?.name || '',
            price: addonInfo?.price || 0, quantity: selected.quantity
        };
    }).filter(addon => addon.quantity > 0);

    const cartItem = {
      ...product,
      quantity: quantity,
      selectedAddons: finalSelectedAddons,
      itemTotalPrice: totalPrice / quantity,
      notes: itemNotes,
      automaticPromotion: activePromotion,
    };
    
    if (editingCartItemId) {
        updateCartItem(editingCartItemId, cartItem);
        toast.success("Item atualizado na sacola!");
    } else {
        addToCart(cartItem);
        toast.success("Item adicionado à sacola!");
    }
    router.push('/');
  };

  if (!product) return <div className="container mx-auto p-8 text-center">Carregando...</div>;
  
  const formatCurrency = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <div>
      <div className="container mx-auto max-w-4xl p-4 md:p-8">
        <Button variant="ghost" onClick={() => router.push('/')} className="mb-6"><ArrowLeft className="h-4 w-4 mr-2" />Voltar ao Cardápio</Button>
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="relative w-full h-96 rounded-lg overflow-hidden shadow-lg">
            {activePromotion && <Badge className="absolute top-2 right-2 z-10 bg-red-600 text-white">{activePromotion.discountType === 'PERCENTAGE' ? `-${activePromotion.discountValue}%` : formatCurrency(activePromotion.discountValue)}</Badge>}
            <Image src={product.imageUrl || DEFAULT_IMAGE_URL} alt={product.name} fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover" onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE_URL }}/>
          </div>
          <div className="flex flex-col">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">{product.name}</h1>
            {activePromotion && <div className="mb-4"><Badge variant="secondary" className="text-base"><Tag className="h-4 w-4 mr-2"/>{activePromotion.name}</Badge></div>}
            {activePromotion ? (
              <div className="flex items-baseline gap-2 mb-4">
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalPrice / quantity)}</p>
                  <s className="text-lg text-muted-foreground">{formatCurrency(product.price)}</s>
              </div>
            ) : (
              <p className="text-2xl font-bold text-primary mb-4">{formatCurrency(product.price)}</p>
            )}
            <p className="text-muted-foreground mb-6">{product.description}</p>
          </div>
        </div>
        <Separator className="my-8" />
        <div className="space-y-8">
          {product.addonGroups.map(group => (
              <div key={group.id}>
                  <h3 className="text-xl font-bold">{group.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <p className={cn(group.required && "font-bold text-amber-600")}>{group.required ? "Obrigatório" : "Opcional"}</p>
                      <Separator orientation="vertical" className="h-4" />
                      <p>Selecione no mínimo {group.minQuantity} e no máximo {group.maxQuantity} item(ns)</p>
                  </div>
                  <div className="space-y-3 mt-4">
                      {group.addons.map(addon => {
                          const selected = selectedAddons[group.id]?.find(a => a.id === addon.id);
                          const quantityInCart = selected?.quantity || 0;
                          return (
                              <div
                                  key={addon.id}
                                  className={cn( "p-3 border rounded-md transition-all flex items-center justify-between gap-4", quantityInCart > 0 ? "border-primary ring-1 ring-primary" : "hover:border-primary/50", quantityInCart === 0 && "cursor-pointer" )}
                                  onClick={quantityInCart === 0 ? () => handleAddonSelection(group.id, addon.id, 'inc') : undefined}
                              >
                                  <div className="flex-grow">
                                      <Label className={cn("font-semibold", quantityInCart === 0 && "cursor-pointer")}>{addon.name}</Label>
                                      {addon.price > 0 && <p className="text-sm text-muted-foreground">{formatCurrency(addon.price)}</p>}
                                  </div>
                                  {quantityInCart > 0 && (
                                      <div className="flex items-center gap-2">
                                          <Button type="button" size="icon" variant="outline" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleAddonSelection(group.id, addon.id, 'dec'); }}>
                                              <Minus className="h-4 w-4"/>
                                          </Button>
                                          <span className="w-6 text-center font-bold">{quantityInCart}</span>
                                          <Button type="button" size="icon" variant="outline" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); handleAddonSelection(group.id, addon.id, 'inc'); }}>
                                              <Plus className="h-4 w-4"/>
                                          </Button>
                                      </div>
                                  )}
                              </div>
                          )
                      })}
                  </div>
              </div>
          ))}
        </div>
        <div className="space-y-2 mt-8"><Label htmlFor="item-notes" className="text-xl font-bold">Observações</Label><Textarea id="item-notes" placeholder="Ex: Sem cebola, etc." value={itemNotes} onChange={(e) => setItemNotes(e.target.value)}/></div>
      </div>
      
      <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm py-4 mt-8 border-t">
        <div className="container max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-3">
                <Button type="button" size="icon" variant="outline" className="h-12 w-12 shrink-0" onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus className="h-6 w-6"/></Button>
                <span className="text-2xl font-bold w-8 text-center">{quantity}</span>
                <Button type="button" size="icon" variant="outline" className="h-12 w-12 shrink-0" onClick={() => setQuantity(q => q + 1)}><Plus className="h-6 w-6"/></Button>
            </div>
            <Button size="lg" onClick={handleAddToCart} disabled={isAddToCartDisabled} className="w-full sm:w-auto sm:flex-grow h-12">
                {editingCartItemId ? `Atualizar (${formatCurrency(totalPrice)})` : `Adicionar (${formatCurrency(totalPrice)})`}
            </Button>
        </div>
      </div>
    </div>
  );
}