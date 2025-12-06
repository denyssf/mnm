import { StockPortionWithItem } from "@mnm/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getStockPortions(): Promise<StockPortionWithItem[]> {
    const response = await fetch(`${API_BASE_URL}/stock/portions/all`);
    if (!response.ok) {
        throw new Error("Falha ao buscar porções do estoque.");
    }
    return response.json();
}