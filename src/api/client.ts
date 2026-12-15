import type { OrderConfirmation, Product, User } from '../types';

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  const data = (await response.json()) as T & { success?: boolean; message?: string; errors?: Record<string, string> };
  if (!response.ok || data.success === false) {
    const error = new Error(data.message || 'Request failed') as Error & {
      fieldErrors?: Record<string, string>;
      status?: number;
    };
    error.fieldErrors = data.errors;
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function fetchProducts(params?: {
  category?: string;
  search?: string;
  featured?: boolean;
}): Promise<{ products: Product[]; categories: string[] }> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params?.search) {
    query.set('search', params.search);
  }
  if (params?.featured) {
    query.set('featured', '1');
  }
  const qs = query.toString();
  return requestJson<{ products: Product[]; categories: string[] }>(
    `/api/products.php${qs ? `?${qs}` : ''}`
  );
}

export async function fetchProductDetail(id: number): Promise<Product> {
  const res = await requestJson<{ product: Product }>(`/api/products.php?id=${encodeURIComponent(String(id))}`);
  return res.product;
}

export async function fetchSession(): Promise<{ authenticated: boolean; user: User | null }> {
  return requestJson<{ authenticated: boolean; user: User | null }>('/api/session.php');
}

export async function registerUser(payload: {
  full_name: string;
  email: string;
  phone: string;
  estate: string;
  password: string;
}): Promise<{ user: User; message: string }> {
  return requestJson<{ user: User; message: string }>('/api/register.php', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<{ user: User; message: string }> {
  return requestJson<{ user: User; message: string }>('/api/login.php', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logoutUser(): Promise<void> {
  await requestJson<{ success: boolean }>('/api/logout.php', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function submitCheckoutOrder(payload: {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_notes: string;
  items: Array<{ product_id: number; quantity: number }>;
}): Promise<{ order: OrderConfirmation; message: string }> {
  return requestJson<{ order: OrderConfirmation; message: string }>('/api/checkout.php', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchOrderHistory(): Promise<OrderConfirmation[]> {
  const res = await requestJson<{ orders: OrderConfirmation[] }>('/api/orders.php');
  return res.orders;
}
