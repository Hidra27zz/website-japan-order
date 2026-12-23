import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getAdminDbClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/auth/session';
import { SEED_DEMO_ORDERS, readLocalUserOrders } from '@/lib/orders-local';
import { getLocalProducts, getLocalBatches, getLocalCustomers } from '@/lib/admin-local';
import type { Product, OrderBatch, Order, Customer } from '@/types';

/*
 * Quy tắc dữ liệu:
 * - Khi đã cấu hình Supabase: LUÔN trả dữ liệu thật từ database (kể cả khi rỗng).
 *   Chỉ dùng dữ liệu local khi request lỗi, để tránh hiển thị dữ liệu giả có id không hợp lệ.
 * - Các hàm dành cho trang Admin (đã được middleware bảo vệ) dùng service-role client
 *   để thấy cả bản ghi đang ẩn / bản nháp.
 */

type ProductQuery = {
  category?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  includeInactive?: boolean;
};

function filterLocalProducts(opts: ProductQuery) {
  let list = [...getLocalProducts()];
  if (!opts.includeInactive) list = list.filter((p) => p.is_active);
  if (opts.category && opts.category !== 'all') {
    list = list.filter((p) => p.category === opts.category);
  }
  if (opts.featured) list = list.filter((p) => p.is_featured);
  if (opts.search) {
    const s = opts.search.toLowerCase();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(s) || (p.name_jp && p.name_jp.toLowerCase().includes(s))
    );
  }
  list.sort((a, b) => a.sort_order - b.sort_order);
  if (opts.limit) list = list.slice(0, opts.limit);
  return list;
}

function withLocalBatchProducts(batch: OrderBatch) {
  return {
    ...batch,
    batch_products: getLocalProducts()
      .slice(0, 4)
      .map((p, index) => ({
        id: `bp-${index}`,
        batch_id: batch.id,
        product_id: p.id,
        price_jpy: 2500,
        price_vnd: 450000,
        stock_limit: 10,
        note: 'Hàng chính hãng siêu thị Ginza',
        sort_order: index + 1,
        is_available: true,
        created_at: batch.created_at,
        products: p,
      })),
  };
}

// ───────────────────────── PRODUCTS ─────────────────────────
export const getProducts = cache(async (opts: ProductQuery = {}): Promise<Product[]> => {
  if (isSupabaseConfigured()) {
    try {
      const client = opts.includeInactive ? await getAdminDbClient() : await createClient();
      let q = client.from('products').select('*');
      if (!opts.includeInactive) q = q.eq('is_active', true);
      if (opts.category && opts.category !== 'all') q = q.eq('category', opts.category);
      if (opts.featured) q = q.eq('is_featured', true);
      if (opts.search) q = q.ilike('name', `%${opts.search}%`);
      q = q.order('sort_order', { ascending: true }).order('created_at', { ascending: false });
      if (opts.limit) q = q.limit(opts.limit);

      const { data, error } = await q;
      if (!error) return (data || []) as Product[];
      console.error('getProducts error:', error.message);
    } catch (err) {
      console.error('getProducts exception:', err);
    }
  }

  return filterLocalProducts(opts);
});

export const getProductBySlug = cache(async (slug: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('products')
        .select('*, batch_products(*, order_batches(*))')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();
      if (!error) return data;
      console.error('getProductBySlug error:', error.message);
    } catch (err) {
      console.error('getProductBySlug exception:', err);
    }
  }

  return getLocalProducts().find((p) => p.slug === slug && p.is_active) || null;
});

// Admin
export const getProductById = cache(async (id: string): Promise<Product | null> => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data, error } = await db.from('products').select('*').eq('id', id).maybeSingle();
    if (error) console.error('getProductById error:', error.message);
    return (data as Product) || null;
  }

  return getLocalProducts().find((p) => p.id === id) || null;
});

// ───────────────────────── BATCHES ─────────────────────────
export const getBatches = cache(
  async (status?: string, includeAll = false): Promise<OrderBatch[]> => {
    if (isSupabaseConfigured()) {
      try {
        const client = includeAll ? await getAdminDbClient() : await createClient();
        let q = client.from('order_batches').select('*');
        if (status) {
          q = q.eq('status', status);
        } else if (!includeAll) {
          q = q.in('status', ['open', 'closed', 'completed']);
        }
        const { data, error } = await q.order('open_at', { ascending: false });
        if (!error) return (data || []) as OrderBatch[];
        console.error('getBatches error:', error.message);
      } catch (err) {
        console.error('getBatches exception:', err);
      }
    }

    const local = getLocalBatches();
    if (status) return local.filter((b) => b.status === status);
    if (includeAll) return local;
    return local.filter((b) => ['open', 'closed', 'completed'].includes(b.status));
  }
);

export const getBatchBySlug = cache(async (slug: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('order_batches')
        .select('*, batch_products(*, products(*))')
        .eq('slug', slug)
        .maybeSingle();
      if (!error) {
        if (data?.batch_products) {
          data.batch_products = data.batch_products
            .filter((bp: { products: Product | null }) => bp.products && bp.products.is_active)
            .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order);
        }
        return data;
      }
      console.error('getBatchBySlug error:', error.message);
    } catch (err) {
      console.error('getBatchBySlug exception:', err);
    }
  }

  const batch = getLocalBatches().find((b) => b.slug === slug);
  return batch ? withLocalBatchProducts(batch) : null;
});

// Admin
export const getBatchById = cache(async (id: string) => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data, error } = await db
      .from('order_batches')
      .select('*, batch_products(*, products(*))')
      .eq('id', id)
      .maybeSingle();
    if (error) console.error('getBatchById error:', error.message);
    if (data?.batch_products) {
      data.batch_products.sort(
        (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order
      );
    }
    return data || null;
  }

  const batch = getLocalBatches().find((b) => b.id === id);
  return batch ? withLocalBatchProducts(batch) : null;
});

export const getOpenBatchPriceMap = cache(async (): Promise<Record<string, number>> => {
  const map: Record<string, number> = {};
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('batch_products')
        .select('product_id, price_vnd, order_batches!inner(status)')
        .eq('is_available', true)
        .eq('order_batches.status', 'open');
      for (const row of data || []) {
        if (row.product_id && typeof row.price_vnd === 'number' && row.price_vnd > 0) {
          map[row.product_id] = row.price_vnd;
        }
      }
      return map;
    } catch {}
  }
  return map;
});

// ───────────────────────── ORDERS (Admin) ─────────────────────────
export const getOrders = cache(async (): Promise<Order[]> => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data, error } = await db
      .from('orders')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) console.error('getOrders error:', error.message);
    return (data || []) as Order[];
  }

  return [...readLocalUserOrders(), ...SEED_DEMO_ORDERS];
});

// BUG-SEC-001: CHỈ trả về đơn hàng thuộc chính user đang đăng nhập.
export const getOrdersByCustomer = cache(async (userId: string): Promise<Order[]> => {
  if (!userId) return [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || user.id !== userId) return [];

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('auth_user_id', user.id)
        .order('created_at', { ascending: false });

      if (error || !data) return [];
      return data as Order[];
    } catch {
      return [];
    }
  }

  return readLocalUserOrders().filter((o) => o.auth_user_id === userId);
});

export const getOrderById = cache(async (id: string): Promise<Order | null> => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data, error } = await db.from('orders').select('*').eq('id', id).maybeSingle();
    if (error) console.error('getOrderById error:', error.message);
    return (data as Order) || null;
  }

  return (
    readLocalUserOrders().find((o) => o.id === id) ||
    SEED_DEMO_ORDERS.find((o) => o.id === id) ||
    null
  );
});

export interface OrderLog {
  id: string;
  order_id: string;
  action: string;
  old_status: string | null;
  new_status: string | null;
  note: string | null;
  performed_by: string | null;
  created_at: string;
}

export const getOrderLogs = cache(async (orderId: string): Promise<OrderLog[]> => {
  if (!isSupabaseConfigured()) return [];
  const db = await getAdminDbClient();
  const { data } = await db
    .from('order_logs')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: false });
  return (data || []) as OrderLog[];
});

// ───────────────────────── CUSTOMERS (Admin) ─────────────────────────
export const getCustomers = cache(async (): Promise<Customer[]> => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data, error } = await db
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) console.error('getCustomers error:', error.message);
    return (data || []) as Customer[];
  }

  return getLocalCustomers();
});

export const getCustomerById = cache(async (id: string): Promise<Customer | null> => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data, error } = await db.from('customers').select('*').eq('id', id).maybeSingle();
    if (error) console.error('getCustomerById error:', error.message);
    return (data as Customer) || null;
  }

  return getLocalCustomers().find((c) => c.id === id) || null;
});

export const getOrdersByCustomerId = cache(async (customerId: string): Promise<Order[]> => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const { data } = await db
      .from('orders')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    return (data || []) as Order[];
  }
  return [];
});

// ───────────────────────── DASHBOARD (Admin) ─────────────────────────
export const getDashboardData = cache(async () => {
  if (isSupabaseConfigured()) {
    const db = await getAdminDbClient();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [openBatches, newOrders, unreadChats, ordersToday, recent] = await Promise.all([
      db.from('order_batches').select('id', { count: 'exact', head: true }).eq('status', 'open'),
      db.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      db
        .from('chat_rooms')
        .select('id', { count: 'exact', head: true })
        .gt('unread_for_admin', 0)
        .eq('is_archived', false),
      db
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', startOfDay.toISOString()),
      db.from('orders').select('*').order('created_at', { ascending: false }).limit(8),
    ]);

    return {
      stats: {
        openBatches: openBatches.count ?? 0,
        newOrders: newOrders.count ?? 0,
        unreadChats: unreadChats.count ?? 0,
        ordersToday: ordersToday.count ?? 0,
      },
      recentOrders: (recent.data || []) as Order[],
    };
  }

  const orders = [...readLocalUserOrders(), ...SEED_DEMO_ORDERS];
  const today = new Date().toDateString();
  return {
    stats: {
      openBatches: getLocalBatches().filter((b) => b.status === 'open').length,
      newOrders: orders.filter((o) => o.status === 'new').length,
      unreadChats: 0,
      ordersToday: orders.filter((o) => new Date(o.created_at).toDateString() === today).length,
    },
    recentOrders: orders.slice(0, 8),
  };
});
