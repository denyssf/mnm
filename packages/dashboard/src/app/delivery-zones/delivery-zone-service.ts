import { DeliveryZone, CreateDeliveryZoneDto, UpdateDeliveryZoneDto } from '@mnm/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const API_URL = `${API_BASE_URL}/delivery-zones`;

export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  const response = await fetch(API_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('Falha ao buscar zonas de entrega.');
  }
  return response.json();
}

export async function createDeliveryZone(data: CreateDeliveryZoneDto): Promise<DeliveryZone> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Falha ao criar zona de entrega.');
  }
  return response.json();
}

export async function updateDeliveryZone(id: string, data: UpdateDeliveryZoneDto): Promise<DeliveryZone> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Falha ao atualizar zona de entrega.');
  }
  return response.json();
}

export async function deleteDeliveryZone(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Falha ao apagar zona de entrega.');
  }
}