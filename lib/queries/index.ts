import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/auth/session';
import { SEED_DEMO_ORDERS, readLocalUserOrders } from '@/lib/orders-local';
import type { Product, OrderBatch, Order, Customer } from '@/types';

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: '1',
    slug: 'nuoc-than-sk-ii-facial-treatment-essence',
    name: 'Nước thần SK-II Facial Treatment Essence',
    name_jp: 'SK-II Facial Treatment Essence',
    short_desc: 'Tinh chất dưỡng da biểu tượng chứa hơn 90% Pitera™ tinh khiết giúp cân bằng và tái tạo bề mặt da.',
    description: 'Chứa Pitera™ lên men tự nhiên giàu vitamin, amino acid và khoáng chất giúp da trong suốt mịn màng.',
    brand: 'SK-II',
    origin: 'Nhật Bản',
    category: 'my-pham',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80'],
    specs: { 'Dung tích': '230ml', 'Xuất xứ': 'Nội địa Nhật Bản', 'Hạn sử dụng': '36 tháng' },
    is_active: true,
    is_featured: true,
    sort_order: 1,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '2',
    slug: 'kem-chong-nang-anessa-perfect-uv-milk',
    name: 'Kem chống nắng Anessa Perfect UV Sunscreen Skincare Milk',
    name_jp: 'Anessa Perfect UV Sunscreen',
    short_desc: 'Sữa chống nắng bảo vệ tối ưu SPF50+ PA++++, chống thấm nước và mồ hôi vượt trội.',
    description: 'Công nghệ Auto Booster tăng cường lớp màng bảo vệ khi tiếp xúc nhiệt, độ ẩm và mồ hôi.',
    brand: 'Shiseido Anessa',
    origin: 'Nhật Bản',
    category: 'my-pham',
    images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80'],
    specs: { 'Dung tích': '60ml', 'Chỉ số': 'SPF50+ / PA++++', 'Xuất xứ': 'Nhật Bản' },
    is_active: true,
    is_featured: true,
    sort_order: 2,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '3',
    slug: 'bot-tra-xanh-matcha-marukyu-koyamaen-aoarashi',
    name: 'Matcha Marukyu Koyamaen Aoarashi (Uji Kyoto)',
    name_jp: 'Marukyu Koyamaen Aoarashi',
    short_desc: 'Bột matcha nghiền cối đá truyền thống từ vùng Uji Kyoto, vị umami thanh dịu và hậu ngọt sâu.',
    description: 'Thu hoạch vụ xuân tại Uji, Kyoto — vùng trà danh tiếng nhất Nhật Bản. Thích hợp pha Usucha hoặc Latte.',
    brand: 'Marukyu Koyamaen',
    origin: 'Uji, Kyoto, Nhật Bản',
    category: 'thuc-pham',
    images: ['https://images.unsplash.com/photo-1582793988951-9aed5509eb97?auto=format&fit=crop&w=900&q=80'],
    specs: { 'Khối lượng': '40g', 'Vùng trà': 'Uji, Kyoto', 'Bảo quản': 'Ngăn mát tủ lạnh' },
    is_active: true,
    is_featured: true,
    sort_order: 3,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '4',
    slug: 'binh-giu-nhiet-tiger-sahara-ultra-light',
    name: 'Bình giữ nhiệt Tiger Sahara Ultra Light',
    name_jp: 'Tiger Sahara Ultra Light Bottle',
    short_desc: 'Bình giữ nhiệt siêu nhẹ thép không gỉ SUS304 phủ lớp chống bám mùi BioGuard độc quyền.',
    description: 'Trọng lượng chỉ ~190g nhờ công nghệ kéo giãn thành thép siêu mỏng. Giữ nhiệt nóng lạnh 6 giờ.',
    brand: 'Tiger Corporation',
    origin: 'Nhật Bản',
    category: 'gia-dung',
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80'],
    specs: { 'Dung tích': '480ml', 'Trọng lượng': '190g', 'Chất liệu': 'Inox 304' },
    is_active: true,
    is_featured: true,
    sort_order: 4,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '5',
    slug: 'mat-na-duong-am-lululun-precious-red',
    name: 'Mặt nạ dưỡng ẩm chuyên sâu LuLuLun Precious Red',
    name_jp: 'LuLuLun Precious Red',
    short_desc: 'Mặt nạ cấp ẩm và phục hồi độ đàn hồi hàng ngày chiết xuất từ cám gạo lên men.',
    description: 'Hộp 32 miếng tiện lợi cho chu trình chăm sóc da mỗi tối. Phức hợp L22 mô phỏng dầu tự nhiên.',
    brand: 'LuLuLun',
    origin: 'Nhật Bản',
    category: 'my-pham',
    images: ['https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=80'],
    specs: { 'Quy cách': 'Hộp 32 miếng', 'Dòng': 'Precious Red' },
    is_active: true,
    is_featured: true,
    sort_order: 5,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
  {
    id: '6',
    slug: 'am-pha-ca-phe-hario-v60-buono-kettle',
    name: 'Ấm rót cổ ngỗng Hario V60 Buono Kettle',
    name_jp: 'Hario V60 Buono Kettle',
    short_desc: 'Ấm rót tay cầm công thái học, vòi cổ ngỗng kiểm soát dòng nước chuẩn xác cho pour-over.',
    description: 'Tương thích mọi loại bếp: gas, hồng ngoại và bếp từ. Vòi mảnh cho dòng chảy ổn định.',
    brand: 'HARIO',
    origin: 'Nhật Bản',
    category: 'gia-dung',
    images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80'],
    specs: { 'Dung tích': '800ml', 'Chất liệu': 'Inox 304' },
    is_active: true,
    is_featured: true,
    sort_order: 6,
    created_at: '2026-11-01T00:00:00.000Z',
    updated_at: '2026-11-01T00:00:00.000Z',
  },
];

const FALLBACK_BATCHES: OrderBatch[] = [
  {
    id: 'b1',
    slug: 'dot-order-cuoi-nam-2026',
    title: 'Đợt order Tokyo & Ginza — Tháng 12/2026',
    description: 'Chuyến bay gom hàng cuối năm tại các trung tâm mua sắm lớn Tokyo, Ginza và Shinjuku. Nhận cọc đến hết ngày chốt.',
    cover_image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1400&q=80',
    open_at: '2026-11-25T00:00:00.000Z',
    close_at: '2026-12-15T23:59:59.000Z',
    expected_arrival: '2026-12-22T00:00:00.000Z',
    status: 'open',
    shipping_note: 'Đồng giá ship nội địa 30.000đ. Đơn trên 2.000.000đ miễn phí giao hàng.',
    exchange_rate: 175.0,
    created_at: '2026-11-25T00:00:00.000Z',
    updated_at: '2026-11-25T00:00:00.000Z',
  },
  {
    id: 'b2',
    slug: 'dot-order-kyoto-thu-2026',
    title: 'Đợt order Kyoto — Trà đạo Uji & Gốm mộc',
    description: 'Chuyến hàng văn hóa truyền thống Kyoto, trà xanh hảo hạng từ cội nguồn Uji.',
    cover_image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80',
    open_at: '2026-10-01T00:00:00.000Z',
    close_at: '2026-10-15T23:59:59.000Z',
    expected_arrival: '2026-10-25T00:00:00.000Z',
    status: 'completed',
    shipping_note: 'Đã hoàn tất giao toàn bộ đơn.',
    exchange_rate: 172.0,
    created_at: '2026-10-01T00:00:00.000Z',
    updated_at: '2026-10-25T00:00:00.000Z',
  },
];

const FALLBACK_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Nguyễn Phương Linh',
    phone: '0901234567',
    zalo: '0901234567',
    facebook: 'fb.com/linh.nguyen',
    address: '12 Lê Lợi, Quận 1, TP.HCM',
    note: 'Khách VIP hay order mỹ phẩm SK-II',
    created_at: '2026-10-25T00:00:00.000Z',
    updated_at: '2026-11-25T00:00:00.000Z',
  },
  {
    id: 'c2',
    name: 'Trần Minh Quân',
    phone: '0988776655',
    zalo: '0988776655',
    facebook: null,
    address: '45 Nguyễn Hữu Cảnh, Bình Thạnh, TP.HCM',
    note: 'Chuyên mua trà Matcha Uji',
    created_at: '2026-11-10T00:00:00.000Z',
    updated_at: '2026-11-25T00:00:00.000Z',
  },
  {
    id: 'c3',
    name: 'Lê Thuỳ Dung',
    phone: '0912345678',
    zalo: '0912345678',
    facebook: 'fb.com/thuydung.le',
    address: '88 Cầu Giấy, Hà Nội',
    note: 'Ship GHTK nhanh',
    created_at: '2026-11-15T00:00:00.000Z',
    updated_at: '2026-11-25T00:00:00.000Z',
  },
];

function filterFallbackProducts(opts: {
  category?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
}) {
  let list = [...FALLBACK_PRODUCTS];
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

  return FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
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

  return FALLBACK_PRODUCTS.find((p) => p.id === id) || null;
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

  if (status) {
    return FALLBACK_BATCHES.filter((b) => b.status === status);
  }
  return FALLBACK_BATCHES;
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

  const batch = FALLBACK_BATCHES.find((b) => b.slug === slug);
  if (!batch) return null;

  return {
    ...batch,
    batch_products: FALLBACK_PRODUCTS.slice(0, 4).map((p, index) => ({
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

  const batch = FALLBACK_BATCHES.find((b) => b.id === id);
  if (!batch) return null;

  return {
    ...batch,
    batch_products: FALLBACK_PRODUCTS.slice(0, 4).map((p, index) => ({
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

  return FALLBACK_CUSTOMERS;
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

  return FALLBACK_CUSTOMERS.find((c) => c.id === id) || null;
});
