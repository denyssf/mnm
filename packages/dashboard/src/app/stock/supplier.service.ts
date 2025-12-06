import { CreateSupplierDto, Supplier } from "@mnm/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function getSuppliers(): Promise<Supplier[]> {
    const response = await fetch(`${API_BASE_URL}/suppliers`);
    if (!response.ok) {
        throw new Error("Falha ao buscar fornecedores.");
    }
    return response.json();
}

export async function createSupplier(data: CreateSupplierDto): Promise<Supplier> {
    const response = await fetch(`${API_BASE_URL}/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Falha ao criar fornecedor.');
    }
    return response.json();
}