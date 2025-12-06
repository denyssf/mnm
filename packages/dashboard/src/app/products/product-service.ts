import { CreateProductDto, Product, UpdateProductDto } from "@mnm/types";

// URL base da sua API do backend
const API_BASE_URL = 'http://localhost:3001';

/**
 * Busca todos os produtos da API.
 */
export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/products`);
  if (!response.ok) {
    throw new Error('Falha ao buscar produtos');
  }
  return response.json();
}

/**
 * Busca um único produto pelo ID.
 */
export async function getProduct(id: string): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id}`);
  if (!response.ok) {
    throw new Error(`Falha ao buscar produto com id: ${id}`);
  }
  return response.json();
}

/**
 * Cria um novo produto.
 */
export async function createProduct(productData: CreateProductDto): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(productData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Falha ao criar produto');
  }
  return response.json();
}

/**
 * Atualiza um produto existente.
 */
export async function updateProduct(id: string, productData: UpdateProductDto): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(productData),
    });
  
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Falha ao atualizar produto');
    }
    return response.json();
}

/**
 * Remove um produto.
 */
export async function deleteProduct(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
  
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Falha ao remover produto');
    }
}

/**
 * Faz upload da imagem de um produto.
 */
export async function uploadProductImage(id: string, file: File): Promise<{ imageUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/products/${id}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Falha ao enviar imagem');
  }
  return response.json();
}