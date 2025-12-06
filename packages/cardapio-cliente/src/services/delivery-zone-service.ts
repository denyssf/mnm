import { DeliveryZone } from '@mnm/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function getActiveDeliveryZones(): Promise<DeliveryZone[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/delivery-zones/active`);
    if (!response.ok) {
      throw new Error("Não foi possível buscar as zonas de entrega.");
    }
    return response.json();
  } catch (error) {
    console.error("Erro ao buscar zonas de entrega:", error);
    return []; // Retorna um array vazio em caso de erro
  }
}