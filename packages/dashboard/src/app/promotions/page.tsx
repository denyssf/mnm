"use client";

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PromotionList } from './promotion-list';
import { PromotionForm } from './promotion-form';
import { PromotionsService, PromotionWithProductCount } from '@/services/promotions.service';
import { toast } from 'sonner';

export default function PromotionsPage() {
  const [activeTab, setActiveTab] = useState("list");
  const [editingPromotionId, setEditingPromotionId] = useState<string | null>(null);
  
  // O estado e a lógica de busca agora vivem aqui, no componente pai.
  const [promotions, setPromotions] = useState<PromotionWithProductCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPromotions = () => {
    setIsLoading(true);
    PromotionsService.findAll()
      .then(data => {
        // Garantimos que 'promotions' seja sempre um array.
        setPromotions(data || []);
      })
      .catch(() => {
        toast.error("Falha ao carregar promoções.");
        setPromotions([]); // Em caso de erro, definimos como um array vazio.
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  const handleEdit = (promotionId: string) => {
    setEditingPromotionId(promotionId);
    setActiveTab("form");
  };

  const handleFormSuccess = () => {
    setEditingPromotionId(null);
    setActiveTab("list");
    fetchPromotions(); // Recarrega a lista após o sucesso
  };

  const handleTabChange = (value: string) => {
    if (value === "list") {
      setEditingPromotionId(null);
    }
    setActiveTab(value);
  }

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Gerenciar Promoções</h1>
        <p className="text-muted-foreground">Crie e organize suas promoções, cupons e destaques.</p>
      </div>
      
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList>
          <TabsTrigger value="list">Minhas Promoções</TabsTrigger>
          <TabsTrigger value="form">
            {editingPromotionId ? 'Editar Promoção' : 'Criar Nova Promoção'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          {/* Passamos os dados e funções como props para o componente da lista */}
          <PromotionList
            onEdit={handleEdit}
            promotions={promotions}
            fetchPromotions={fetchPromotions}
            isLoading={isLoading}
          />
        </TabsContent>
        <TabsContent value="form" className="mt-6">
          <PromotionForm promotionId={editingPromotionId} onSuccess={handleFormSuccess} />
        </TabsContent>
      </Tabs>
    </div>
  );
}