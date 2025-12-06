"use client";

import React from 'react'; // <-- CORREÇÃO APLICADA AQUI
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Star } from "lucide-react";
import { Separator } from "./ui/separator";

interface ReviewsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

// Dados de exemplo que serão substituídos pela lógica real no futuro
const dummyReviews = [
  {
    id: 1,
    name: "Juliana P.",
    rating: 5,
    comment: "Melhor pizza que já comi na cidade! A entrega foi super rápida e o pedido chegou quentinho. Recomendo demais!",
  },
  {
    id: 2,
    name: "Marcos L.",
    rating: 5,
    comment: "Atendimento impecável e sabor incrível. O Misto é simples e perfeito. Virei cliente fiel com certeza.",
  },
  {
    id: 3,
    name: "Fernanda S.",
    rating: 4,
    comment: "Gostei bastante, o lanche é muito bem servido. Apenas uma sugestão: poderiam ter mais opções de molhos.",
  },
  {
    id: 4,
    name: "Ricardo A.",
    rating: 5,
    comment: "Qualidade nota 10! Ingredientes frescos e a montagem do pedido é muito cuidadosa. Vale cada centavo.",
  },
];

// Pequeno componente para renderizar as estrelas
const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
        }`}
      />
    ))}
  </div>
);


export function ReviewsModal({ isOpen, onOpenChange }: ReviewsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Avaliações de Nossos Clientes</DialogTitle>
          <DialogDescription>
            Veja o que outros clientes estão dizendo sobre nós.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {dummyReviews.map((review, index) => (
            <React.Fragment key={review.id}>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <span className="font-semibold">{review.name}</span>
                    <StarRating rating={review.rating} />
                </div>
                <p className="text-sm text-muted-foreground">{review.comment}</p>
              </div>
              {index < dummyReviews.length - 1 && <Separator />}
            </React.Fragment>
          ))}
        </div>
        <DialogFooter className="flex-col sm:flex-col sm:items-start sm:justify-start gap-2">
          {/* Este botão futuramente será condicional, aparecendo apenas para clientes logados com pedidos a avaliar */}
          <p className="text-xs text-muted-foreground">Fez um pedido recentemente?</p>
          <Button className="w-full">Avalie seus pedidos pendentes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}