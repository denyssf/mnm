// --- CORREÇÃO APLICADA AQUI: Tipos agora são importados de @mnm/types ---
import { GetOrderHistoryQueryDto, OrderHistoryResponse } from "@mnm/types";
import { toast } from "sonner";

const API_URL = 'http://localhost:3001/orders/history';

export const HistoryService = {
  async findHistory(filters: Partial<GetOrderHistoryQueryDto>): Promise<OrderHistoryResponse> {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (value instanceof Date) {
          params.append(key, value.toISOString());
        } else {
          params.append(key, String(value));
        }
      }
    });

    try {
      const response = await fetch(`${API_URL}?${params.toString()}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Falha ao buscar o histórico de pedidos.');
      }
      return response.json();
    } catch (error) {
      toast.error("Erro ao carregar o histórico. Tente novamente.");
      console.error(error);
      return {
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10, // Ajustado para corresponder ao padrão da página
          totalPages: 1,
        },
      };
    }
  },
};