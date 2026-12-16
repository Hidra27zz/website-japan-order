import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/auth/session';
import { SEED_DEMO_ORDERS, readLocalUserOrders } from '@/lib/orders-local';
import { getLocalProducts, getLocalBatches, getLocalCustomers } from '@/lib/admin-local';
import type { Product, OrderBatch, Order, Customer } from '@/types';

function filterFallbackProducts(opts: {
  category?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
}) {
  let list = [...getLocalProducts()];
  if (opts.category && opts.category !== 'all') {
    list = list.filter((p) => p.category === opts.category);
  }
  if (opts.featured) {
    list = list.filter((p) => p.is_featured);
  }
  if (opts.search) {
    const s = opts.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        (p.name_jp && p.name_jp.toLowerCase().includes(s))
    );
  }
  if (opts.limit) {
    list = list.slice(0, opts.limit);
  }
  return list;
}

export const getProducts = cache(
  async (opts: {
    category?: string;
    search?: string;
    featured?: boolean;
    limit?: number;
  } = {}) => {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        let q = supabase.from('products').select('*').eq('is_active', true);

        if (opts.category && opts.category !== 'all') {
          q = q.eq('category', opts.category);
        }
        if (opts.featured) {
          q = q.eq('is_featured', true);
        }
        if (opts.search) {
          q = q.ilike('name', `%${opts.search}%`);
        }
        if (opts.limit) {
          q = q.limit(opts.limit);
        }

        const { data, error } = await q.order('sort_order', { ascending: true });
        if (!error && data && data.length > 0) {
          return data as Product[];
        }
      } catch {}
    }

    return filterFallbackProducts(opts);
  }
);

export const getProductBySlug = cache(async (slug: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('products')
        .select('*, batch_products(*, order_batches(*))')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();

      if (data) return data;
    } catch {}
  }

  return getLocalProducts().find((p) => p.slug === slug) || null;
});

export const getProductById = cache(async (id: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (data) return data as Product;
    } catch {}
  }

  return getLocalProducts().find((p) => p.id === id) || null;
});

export const getBatches = cache(async (status?: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let q = supabase.from('order_batches').select('*');
      if (status) {
        q = q.eq('status', status);
      } else {
        q = q.in('status', ['open', 'closed', 'completed']);
      }
      const { data } = await q.order('open_at', { ascending: false });
      if (data && data.length > 0) return data as OrderBatch[];
    } catch {}
  }

  const localBatches = getLocalBatches();
  if (status) {
    return localBatches.filter((b) => b.status === status);
  }
  return localBatches;
});

export const getBatchBySlug = cache(async (slug: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('order_batches')
        .select('*, batch_products(*, products(*))')
        .eq('slug', slug)
        .maybeSingle();
      if (data) return data;
    } catch {}
  }

  const batch = getLocalBatches().find((b) => b.slug === slug);
  if (!batch) return null;

  return {
    ...batch,
    batch_products: getLocalProducts().slice(0, 4).map((p, index) => ({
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
});

export const getBatchById = cache(async (id: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('order_batches')
        .select('*, batch_products(*, products(*))')
        .eq('id', id)
        .maybeSingle();
      if (data) return data;
    } catch {}
  }

  const batch = getLocalBatches().find((b) => b.id === id);
  if (!batch) return null;

  return {
    ...batch,
    batch_products: getLocalProducts().slice(0, 4).map((p, index) => ({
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
});

// CHỈ dành cho trang Admin (bảo vệ bởi middleware & getAdminSession)
export const getOrders = cache(async () => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as Order[];
    } catch {}
  }

  const localOrders = readLocalUserOrders();
  return [...localOrders, ...SEED_DEMO_ORDERS];
});

// BUG-SEC-001 FIX: CHỈ trả về đơn hàng thuộc chính user đang đăng nhập.
// Tuyệt đối KHÔNG trả toàn bộ đơn hay seed demo orders!
export const getOrdersByCustomer = cache(async (userId: string): Promise<Order[]> => {
  if (!userId) {
    return [];
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || user.id !== userId) {
        return [];
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('auth_user_id', user.id)
        .order('created_at', { ascending: false });

      if (error || !data) {
        return [];
      }
      return data as Order[];
    } catch {
      return [];
    }
  }

  // Chế độ local: chỉ trả về đơn do chính userId này đặt, KHÔNG bao giờ fallback sang SEED_DEMO_ORDERS
  const localOrders = readLocalUserOrders();
  return localOrders.filter((o) => o.auth_user_id === userId);
});

export const getOrderById = cache(async (id: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (data) return data as Order;
    } catch {}
  }

  const localOrders = readLocalUserOrders();
  return (
    localOrders.find((o) => o.id === id) ||
    SEED_DEMO_ORDERS.find((o) => o.id === id) ||
    null
  );
});

export const getCustomers = cache(async () => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      if (data && data.length > 0) return data as Customer[];
    } catch {}
  }

  return getLocalCustomers();
});

export const getCustomerById = cache(async (id: string) => {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('customers')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (data) return data as Customer;
    } catch {}
  }

  return getLocalCustomers().find((c) => c.id === id) || null;
});
