"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Category, Product, ProductStatus, Promotion, DiscountType } from "@mnm/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CategoryNav } from "@/components/category-nav";
import { ReviewsModal } from "@/components/reviews-modal";
import { Star, Bike } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";

interface ProductWithPromotions extends Product {
  promotions: Promotion[];
}
interface CategoryWithProducts extends Category {
  products: ProductWithPromotions[];
}

const formatDiscount = (promotion: Promotion) => {
    if (promotion.discountType === DiscountType.PERCENTAGE) {
        return `-${promotion.discountValue}%`;
    }
    return `-${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(promotion.discountValue)}`;
};

const calculateDiscountedPrice = (price: number, promotion: Promotion) => {
    if (promotion.discountType === DiscountType.PERCENTAGE) {
        return price - (price * promotion.discountValue / 100);
    }
    return Math.max(0, price - promotion.discountValue);
};

export default function MenuPage() {
  const [categories, setCategories] = useState<CategoryWithProducts[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);

  useEffect(() => {
    async function fetchMenu() {
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:3001/products/menu');
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        } else {
          console.error("Erro ao buscar o cardápio:", response.statusText);
          setCategories([]);
        }
      } catch (error) {
        console.error("Falha na requisição do cardápio:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMenu();
  }, []);

  return (
    <div className="relative">
      <div className="absolute top-6 right-6 z-40">
        <ThemeToggle />
      </div>

      <div className="w-full h-48 relative">
        <Image 
          src={'http://localhost:3001/uploads/item_sem_imagem.png'} 
          alt="Banner do Restaurante" 
          fill 
          className="object-cover" 
          priority
        />
      </div>

      <div className="text-center my-8 md:my-12">
        <h1 className="text-4xl font-bold tracking-tight">Nosso Cardápio</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Escolha os melhores itens para o seu pedido.
        </p>
      </div>

      <div className="container mx-auto px-4 mb-8">
        <div className="border rounded-lg p-4">
          <div className="flex flex-col sm:flex-row items-center justify-around gap-4">
            <button
              onClick={() => setIsReviewsModalOpen(true)}
              className="p-2 rounded-md flex-1 flex items-center gap-4 hover:bg-accent transition-colors text-left w-full justify-center sm:justify-start"
            >
              <Star className="h-6 w-6 text-yellow-400 shrink-0" />
              <div>
                <p className="font-semibold">Avaliações</p>
                <p className="text-sm text-muted-foreground">O que nossos clientes dizem</p>
              </div>
            </button>

            <Separator orientation="vertical" className="h-10 hidden sm:block" />
            <Separator orientation="horizontal" className="w-full sm:hidden" />

            <div className="p-2 flex-1 flex items-center gap-4 w-full justify-center sm:justify-start">
              <Bike className="h-6 w-6 text-primary shrink-0" />
              <div>
                <p className="font-semibold">Entrega e Taxas</p>
                <p className="text-sm text-muted-foreground">Tempo médio: 30-45 min</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CategoryNav categories={categories} />
      
      <div className="container mx-auto p-4 md:p-8 mt-6">
        {isLoading ? (
          <p className="text-center text-muted-foreground">Carregando cardápio...</p>
        ) : categories.length > 0 ? (
          <div className="space-y-12">
            {categories.map((category) => (
              <section key={category.id} id={category.id} className="pt-4 -mt-4">
                <h2 className="text-3xl font-bold mb-6 border-b pb-2">
                  {category.name === 'Destaques!' && '⭐ '}
                  {category.name}
                </h2>
                <div className={cn(
                  "grid gap-6",
                  category.name === 'Destaques!' 
                    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    : "grid-cols-1 lg:grid-cols-2"
                )}>
                  {category.products.map((product) => {
                    const isSoldOut = product.status === ProductStatus.SOLD_OUT;
                    const activePromotion = product.promotions?.find(p => !p.requiresCode);
                    const isFeaturedCategory = category.name === 'Destaques!';
                    
                    return (
                      <Link href={`/products/${product.id}`} key={product.id} className={cn("rounded-lg", isSoldOut && "opacity-60 pointer-events-none")}>
                        <Card className="h-full transition-shadow duration-300 hover:shadow-xl">
                          {isFeaturedCategory ? (
                            <div className="flex flex-col h-full">
                              <CardHeader className="p-0 relative">
                                {activePromotion && !isSoldOut && (<Badge className="absolute top-2 right-2 z-10 bg-red-600 text-white">{formatDiscount(activePromotion)}</Badge>)}
                                {isSoldOut && (<div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10"><span className="text-white text-2xl font-bold border-4 border-white p-4 -rotate-12">ESGOTADO</span></div>)}
                                <div className={`relative w-full h-48 ${isSoldOut ? 'grayscale' : ''}`}>
                                  <Image src={product.imageUrl || '/placeholder.png'} alt={product.name} fill style={{objectFit:"cover"}} className="rounded-t-lg"/>
                                </div>
                              </CardHeader>
                              <CardContent className="p-4 flex-grow">
                                <CardTitle className="text-xl">{product.name}</CardTitle>
                              </CardContent>
                              <CardFooter className="p-4 pt-0">
                                <div className="flex flex-col items-start">
                                  {activePromotion && !isSoldOut && (<s className="text-sm text-muted-foreground">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(product.price)}</s>)}
                                  <p className="text-xl font-bold text-primary">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(activePromotion && !isSoldOut ? calculateDiscountedPrice(product.price, activePromotion) : product.price)}</p>
                                </div>
                              </CardFooter>
                            </div>
                          ) : (
                            <div className="flex h-full">
                              <div className="relative w-32 h-full shrink-0">
                                <Image src={product.imageUrl || '/placeholder.png'} alt={product.name} fill style={{objectFit:"cover"}} className="rounded-l-lg"/>
                                {activePromotion && !isSoldOut && (<Badge className="absolute top-2 right-2 z-10 bg-red-600 text-white">{formatDiscount(activePromotion)}</Badge>)}
                                {isSoldOut && (<div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10"><span className="text-white text-lg font-bold p-2 -rotate-12">ESGOTADO</span></div>)}
                              </div>
                              <div className="p-4 flex flex-col flex-grow min-w-0">
                                <CardTitle className="text-xl">{product.name}</CardTitle>
                                <p className="text-sm text-muted-foreground flex-grow my-2 line-clamp-2">{product.description}</p>
                                <div className="flex items-end">
                                  {activePromotion && !isSoldOut && (<s className="text-sm text-muted-foreground mr-2">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(product.price)}</s>)}
                                  <p className="text-xl font-bold text-primary">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(activePromotion && !isSoldOut ? calculateDiscountedPrice(product.price, activePromotion) : product.price)}</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-10">
            Nenhum produto encontrado no cardápio de hoje.
          </p>
        )}
      </div>
      <ReviewsModal isOpen={isReviewsModalOpen} onOpenChange={setIsReviewsModalOpen} />
    </div>
  );
}