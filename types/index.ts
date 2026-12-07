export type BatchStatus = 'draft' | 'open' | 'closed' | 'completed' | 'cancelled';

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'deposited'
  | 'ordered'
  | 'shipping'
  | 'arrived'
  | 'done'
  | 'cancelled';

export type ProductCategory = 'my-pham' | 'gia-dung' | 'thuc-pham' | 'khac';

export interface Product {
  id: string;
  slug: string;
  name: string;
  name_jp?: string | null;
  short_desc?: string | null;
  description?: string | null;
  brand?: string | null;
  origin: string;
  category: ProductCategory;
  images: string[];
  specs: Record<string, string>;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OrderBatch {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  cover_image?: string | null;
  open_at: string;
  close_at: string;
  expected_arrival?: string | null;
  status: BatchStatus;
  shipping_note?: string | null;
  exchange_rate?: number | null;
  created_at: string;
  updated_at: string;
}

export interface BatchProduct {
  id: string;
  batch_id: string;
  product_id: string;
  price_jpy?: number | null;
  price_vnd?: number | null;
  stock_limit?: number | null;
  note?: string | null;
  sort_order: number;
  is_available: boolean;
  created_at: string;
  product?: Product;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string | null;
  zalo?: string | null;
  facebook?: string | null;
  address?: string | null;
  note?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  product_id: string;
  name: string;
  qty: number;
  price_vnd: number;
  is_custom?: boolean;
  link?: string | null;
  note?: string | null;
}

export interface Order {
  id: string;
  code: string;
  customer_id?: string | null;
  auth_user_id?: string | null;
  customer_email?: string | null;
  batch_id?: string | null;
  customer_name: string;
  customer_phone?: string | null;
  customer_zalo?: string | null;
  items: OrderItem[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  deposit: number;
  status: OrderStatus;
  admin_note?: string | null;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface ChatRoom {
  id: string;
  guest_token: string;
  guest_name?: string | null;
  customer_id?: string | null;
  last_message_at: string;
  unread_for_admin: number;
  unread_for_guest: number;
  is_archived: boolean;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  sender_type: 'guest' | 'admin';
  sender_name?: string | null;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface SiteSettingsShopInfo {
  name: string;
  phone: string;
  zalo: string;
  facebook: string;
  address: string;
  bank_account: string;
}
