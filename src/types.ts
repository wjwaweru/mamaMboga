export interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  unit: string;
  price_kes: number;
  stock_qty: number;
  origin: string;
  harvest_note: string;
  description: string;
  image_url: string;
  rollover_image_url: string;
  is_featured: boolean;
}

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  estate: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItemSummary {
  product_id: number;
  product_name: string;
  unit_price_kes: number;
  quantity: number;
  line_total_kes: number;
}

export interface OrderConfirmation {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_notes: string;
  payment_method: string;
  subtotal_kes: number;
  delivery_fee_kes: number;
  total_kes: number;
  status: string;
  items?: OrderItemSummary[];
  created_at: string;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'catalogue'; category?: string }
  | { name: 'product'; id: number }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'account' };
