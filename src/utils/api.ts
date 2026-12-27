import type { Order, Product, ProductCategory } from '../types';

export interface RiderStats {
  earnings: number;
  deliveries: number;
  baseEarnings: number;
  tips: number;
}

export interface StoreBootstrapResponse {
  mode: 'mongodb';
  dbName: string;
  products: Product[];
  orders: Order[];
  rider: RiderStats;
}

export interface HealthResponse {
  ok: boolean;
  mode: 'mongodb' | 'local';
  configured: boolean;
  connected: boolean;
  dbName: string;
  message: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => requestJson<HealthResponse>('/api/health'),
  getStore: () => requestJson<StoreBootstrapResponse>('/api/store'),
  createProduct: (payload: {
    name: string;
    category: Exclude<ProductCategory, 'All'>;
    price: number;
    stock: number;
  }) =>
    requestJson<{ product: Product }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStock: (productId: string, body: { delta: number } | { stock: number }) =>
    requestJson<{ product: Product }>(`/api/products/${encodeURIComponent(productId)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  placeOrder: (payload: {
    customer: string;
    address: string;
    slot: string;
    paymentMethod: string;
    promoCode?: string;
    items: Array<{ productId: string; qty: number }>;
  }) =>
    requestJson<{ order: Order; products: Product[] }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrderItem: (orderId: string, payload: { itemIndex: number; picked?: boolean; substituted?: boolean }) =>
    requestJson<{ order: Order }>(`/api/orders/${encodeURIComponent(orderId)}/item`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (orderId: string, stepIndex: number) =>
    requestJson<{ order: Order }>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ stepIndex }),
    }),
  completeRiderDelivery: (payload: { orderId?: string; otp: string }) =>
    requestJson<{ order: Order | null; rider: RiderStats }>('/api/rider/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
