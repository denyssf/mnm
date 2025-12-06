"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Product, Promotion, DiscountType } from "@mnm/types";
import { toast } from "sonner";

export interface CartAddon { id: string; name: string; price: number; quantity: number; }
export interface CartItem extends Product { cartItemId: string; quantity: number; selectedAddons: CartAddon[]; itemTotalPrice: number; notes?: string; automaticPromotion: Promotion | null; }

interface PromotionWithProducts extends Promotion {
  products: { id: string }[];
}

interface CartContextType { 
    items: CartItem[]; 
    addToCart: (item: Omit<CartItem, 'cartItemId' | 'quantity'> & { quantity: number }) => void; 
    removeFromCart: (cartItemId: string) => void; 
    updateItemQuantity: (cartItemId: string, quantity: number) => void; 
    updateCartItem: (oldCartItemId: string, newItem: Omit<CartItem, 'cartItemId' | 'quantity'> & { quantity: number }) => void;
    clearCart: () => void; 
    getCartItemCount: () => number; 
    subtotal: number; 
    discountAmount: number; 
    total: number; 
    appliedPromotion: PromotionWithProducts | null; 
    applyPromoCode: (code: string) => Promise<boolean>; 
    removePromoCode: () => void; 
    isLoading: boolean; 
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const API_BASE_URL = 'http://localhost:3001';

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [subtotal, setSubtotal] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [total, setTotal] = useState(0);
  const [appliedPromotion, setAppliedPromotion] = useState<PromotionWithProducts | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      const storedItems = localStorage.getItem("mnm-cart-items");
      const storedPromo = localStorage.getItem("mnm-cart-promo");
      if (storedItems) setItems(JSON.parse(storedItems));
      if (storedPromo) setAppliedPromotion(JSON.parse(storedPromo));
    } catch (error) { console.error("Falha ao carregar o carrinho do localStorage", error); }
    setIsInitialLoad(false);
  }, []);

  useEffect(() => {
    if (!isInitialLoad) {
      localStorage.setItem("mnm-cart-items", JSON.stringify(items));
      localStorage.setItem("mnm-cart-promo", JSON.stringify(appliedPromotion));
      
      const calculateDiscountedPrice = (price: number, promotion: Promotion) => {
        if (promotion.discountType === DiscountType.PERCENTAGE) return price - (price * promotion.discountValue / 100);
        return Math.max(0, price - promotion.discountValue);
      };

      const newSubtotal = items.reduce((sum, item) => {
          const addonsTotal = item.selectedAddons.reduce((addonSum, addon) => addonSum + (addon.price * addon.quantity), 0);
          return sum + (item.price + addonsTotal) * item.quantity;
      }, 0);

      let newDiscount = 0;
      if (appliedPromotion) {
        const promoProductIds = new Set(appliedPromotion.products.map(p => p.id));
        const eligibleItems = items.filter(item => promoProductIds.has(item.id));
        
        if(eligibleItems.length > 0) {
            const eligibleTotal = eligibleItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
            if (appliedPromotion.discountType === DiscountType.FIXED) {
                newDiscount = Math.min(appliedPromotion.discountValue, eligibleTotal);
            } else if (appliedPromotion.discountType === DiscountType.PERCENTAGE) {
                newDiscount = (eligibleTotal * appliedPromotion.discountValue) / 100;
            }
        } else {
            removePromoCode(true); 
            toast.error("Este cupom não se aplica aos itens na sua sacola.");
        }
      } else {
        newDiscount = items.reduce((sum, item) => {
          if (item.automaticPromotion) {
            const itemDiscount = item.price - calculateDiscountedPrice(item.price, item.automaticPromotion);
            return sum + (itemDiscount * item.quantity);
          }
          return sum;
        }, 0);
      }
      setSubtotal(newSubtotal);
      setDiscountAmount(newDiscount);
      setTotal(newSubtotal - newDiscount);
    }
  }, [items, appliedPromotion, isInitialLoad]);

  const generateCartItemId = (productId: string, addons: CartAddon[], notes?: string) => {
    const addonSignature = addons.map(a => `${a.id}x${a.quantity}`).sort().join(',');
    return `${productId}-[${addonSignature}]-[${notes || ''}]`;
  };

  const addToCart = (itemToAdd: Omit<CartItem, 'cartItemId' | 'quantity'> & { quantity: number }) => {
    const cartItemId = generateCartItemId(itemToAdd.id, itemToAdd.selectedAddons, itemToAdd.notes);
    setItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.cartItemId === cartItemId);
      if (existingItem) return prevItems.map((item) => item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + itemToAdd.quantity } : item);
      return [...prevItems, { ...itemToAdd, cartItemId, quantity: itemToAdd.quantity }];
    });
    if (appliedPromotion) {
      removePromoCode(true);
      toast.info("O cupom foi removido para recalcular o desconto com o novo item.");
    }
    toast.success(`${itemToAdd.name} adicionado à sacola!`);
  };
  
  const updateCartItem = (oldCartItemId: string, newItem: Omit<CartItem, 'cartItemId' | 'quantity'> & { quantity: number }) => {
    const newCartItemId = generateCartItemId(newItem.id, newItem.selectedAddons, newItem.notes);
    
    setItems(prevItems => {
        const filteredItems = prevItems.filter(item => item.cartItemId !== oldCartItemId);
        return [...filteredItems, { ...newItem, cartItemId: newCartItemId, quantity: newItem.quantity }];
    });
    toast.success(`${newItem.name} atualizado na sacola!`);
  };

  const clearCart = () => { 
    setItems([]); 
    setAppliedPromotion(null);
    localStorage.removeItem("mnm-cart-items");
    localStorage.removeItem("mnm-cart-promo");
  };

  const removeFromCart = (cartItemId: string) => { setItems(prevItems => prevItems.filter(item => item.cartItemId !== cartItemId)); toast.info("Item removido da sacola."); };
  const getCartItemCount = () => items.reduce((count, item) => count + item.quantity, 0);
  const updateItemQuantity = (cartItemId: string, quantity: number) => { setItems((prevItems) => prevItems.map((item) => item.cartItemId === cartItemId ? { ...item, quantity } : item).filter((item) => item.quantity > 0)); };
  
  const removePromoCode = (silent = false) => { 
    setAppliedPromotion(null);
    if (!silent) {
      toast.info("Cupom removido."); 
    }
  };
  
  const applyPromoCode = async (promoCode: string): Promise<boolean> => {
    if (!promoCode.trim()) return false;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/promotions/code/${promoCode}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Cupom inválido ou expirado.');
      }
      const promotion: PromotionWithProducts = await response.json();
      setAppliedPromotion(promotion);
      toast.success(`Cupom "${promotion.name}" aplicado com sucesso!`);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível aplicar o cupom.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateItemQuantity, updateCartItem, clearCart, getCartItemCount, subtotal, discountAmount, total, appliedPromotion, applyPromoCode, removePromoCode, isLoading }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => { const context = useContext(CartContext); if (context === undefined) { throw new Error("useCart must be used within a CartProvider"); } return context; };