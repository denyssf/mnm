import { CreateStockItemDto, FindAllStockDto, StockEntryDto, StockItem, UpdateStockItemDto } from "@mnm/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export type StockItemWithSupplier = StockItem & {
    supplier: {
        id: string;
        name: string;
    }
}

export async function getStockItems(params?: FindAllStockDto): Promise<StockItemWithSupplier[]> {
    const query = new URLSearchParams();
    if (params) {
        if (params.name) query.append('name', params.name);
        if (params.orderBy) query.append('orderBy', params.orderBy);
        if (params.expiryDateStart) query.append('expiryDateStart', params.expiryDateStart.toISOString());
        if (params.expiryDateEnd) query.append('expiryDateEnd', params.expiryDateEnd.toISOString());
    }
    
    const response = await fetch(`${API_BASE_URL}/stock?${query.toString()}`);
    if (!response.ok) {
        throw new Error("Falha ao buscar itens do estoque.");
    }
    return response.json();
}


export async function createStockItem(data: CreateStockItemDto): Promise<StockItem> {
    const response = await fetch(`${API_BASE_URL}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Falha ao criar item no estoque.');
    }
    return response.json();
}

export async function updateStockItem(id: string, data: UpdateStockItemDto): Promise<StockItem> {
    const response = await fetch(`${API_BASE_URL}/stock/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Falha ao atualizar item no estoque.');
    }
    return response.json();
}

export async function deleteStockItem(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/stock/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Falha ao excluir item do estoque.');
    }
}

// --- NOVA FUNÇÃO ADICIONADA ---
export async function addStockEntry(id: string, data: StockEntryDto): Promise<StockItem> {
    const response = await fetch(`${API_BASE_URL}/stock/${id}/entry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Falha ao dar entrada no estoque.');
    }
    return response.json();
}

export async function removeStockEntry(id: string, data: StockExitDto): Promise<StockItem> {
    const response = await fetch(`${API_BASE_URL}/stock/${id}/exit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Falha ao dar saída no estoque.');
    }
    return response.json();
}