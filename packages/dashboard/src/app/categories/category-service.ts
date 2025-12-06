import { Category } from '@mnm/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3001';

export const getCategories = async (): Promise<Category[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/categories`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('A resposta da rede não foi boa');
    }
    return response.json();
  } catch (error) {
    console.error('Falha ao buscar categorias:', error);
    return [];
  }
};

export const createCategory = async (data: { name: string }): Promise<Category> => {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Falha ao criar categoria');
  }
  return response.json();
};

export const updateCategory = async (id: string, data: { name: string }): Promise<Category> => {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Falha ao atualizar categoria');
  }
  return response.json();
};

export const deleteCategory = async (id: string): Promise<boolean> => {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Falha ao deletar categoria');
  }
  return true;
};

export const reorderCategories = async (categoryIds: string[]): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/categories/reorder`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ categoryIds }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Falha ao reordenar categorias');
  }
};