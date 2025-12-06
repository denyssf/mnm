import { DeliveryType, OrderStatus } from "@prisma/client";
import type { Product, Order as OrderType } from "@mnm/types"; // Usando um alias para evitar conflito de nome

export interface OrderPromotion {
  id: string;
  name: string;
}

export interface OrderItemAddon {
  id: string;
  quantity: number;
  price: number;
  addon: {
    name: string;
  }
}

export interface OrderItem {
  id:string;
  quantity: number;
  price: number;
  product: Product;
  addons: OrderItemAddon[];
  notes?: string | null;
}

// Renomeando a interface local para evitar conflito com o nome do Service
export interface Order extends OrderType {
  // O tipo `OrderType` do @mnm/types já inclui os novos campos
  // que foram adicionados via Prisma. Esta interface herda todos eles.
}

export const OrderService = {
  async getOrders(): Promise<Order[]> {
    try {
      const response = await fetch('http://localhost:3001/orders', {
        cache: 'no-store',
      });
      if (!response.ok) return [];
      return response.json();
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      return [];
    }
  },

  async getOrderById(id: string): Promise<Order | null> {
    try {
      const response = await fetch(`http://localhost:3001/orders/${id}`, {
        cache: 'no-store',
      });
      if (!response.ok) return null;
      return response.json();
    } catch (error) {
      console.error(`Failed to fetch order ${id}:`, error);
      return null;
    }
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
    try {
      const response = await fetch(`http://localhost:3001/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
       if (!response.ok) return null;
       return response.json();
    } catch (error) {
       console.error(`Failed to update order status ${id}:`, error);
       return null;
    }
  }
};