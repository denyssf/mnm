import { CreatePromotionDto, Promotion, UpdatePromotionDto, Product } from "@mnm/types";
import { toast } from "sonner";

const API_BASE_URL = 'http://localhost:3001';

// Tipo para a resposta da listagem de promoções (inclui a contagem de produtos e o status)
export type PromotionWithProductCount = Promotion & {
  isActive: boolean; // <-- Campo adicionado
  _count: {
    products: number;
  };
};

// Tipo para o formulário (inclui os produtos selecionados)
export type PromotionWithProducts = Promotion & {
    products: { id: string; name: string }[];
}

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.json();
    const errorMessage = errorData.message || 'Ocorreu um erro na requisição.';
    throw new Error(errorMessage);
  }
  return response.json();
};

export const PromotionsService = {
  async findAll(): Promise<PromotionWithProductCount[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/promotions`, { cache: 'no-store' });
      return handleResponse(response);
    } catch (error: any) {
      toast.error("Erro ao carregar promoções.", { description: error.message });
      return [];
    }
  },

  async findOne(id: string): Promise<PromotionWithProducts | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/promotions/${id}`, { cache: 'no-store' });
      return handleResponse(response);
    } catch (error: any) {
      toast.error("Erro ao buscar detalhes da promoção.", { description: error.message });
      return null;
    }
  },

  async create(data: CreatePromotionDto): Promise<Promotion | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/promotions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const newPromotion = await handleResponse(response);
      toast.success("Promoção criada com sucesso!");
      return newPromotion;
    } catch (error: any) {
      toast.error("Falha ao criar promoção.", { description: error.message });
      return null;
    }
  },

  async update(id: string, data: UpdatePromotionDto): Promise<Promotion | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/promotions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const updatedPromotion = await handleResponse(response);
      toast.success("Promoção atualizada com sucesso!");
      return updatedPromotion;
    } catch (error: any) {
      toast.error("Falha ao atualizar promoção.", { description: error.message });
      return null;
    }
  },

  async remove(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/promotions/${id}`, {
        method: 'DELETE',
      });
      await handleResponse(response);
      toast.success("Promoção removida com sucesso!");
      return true;
    } catch (error: any) {
      toast.error("Falha ao remover promoção.", { description: error.message });
      return false;
    }
  },

  // --- NOVA FUNÇÃO ADICIONADA AQUI ---
  async toggleActiveState(id: string): Promise<Promotion | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/promotions/${id}/toggle-active`, {
        method: 'PATCH',
      });
      const updatedPromotion = await handleResponse(response);
      toast.success(`Promoção "${updatedPromotion.name}" foi ${updatedPromotion.isActive ? 'ativada' : 'pausada'}.`);
      return updatedPromotion;
    } catch (error: any) {
      toast.error("Falha ao alterar status da promoção.", { description: error.message });
      return null;
    }
  },

  async getProductsForSelect(): Promise<{ id: string; name: string }[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/products`, { cache: 'no-store' });
        const products: Product[] = await handleResponse(response);
        return products.map(p => ({ id: p.id, name: p.name }));
    } catch (error: any) {
        toast.error("Erro ao carregar lista de produtos.");
        return [];
    }
  }
};