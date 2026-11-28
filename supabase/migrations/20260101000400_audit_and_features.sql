-- =====================================================
-- BẢNG: order_logs (Audit log lịch sử thay đổi trạng thái đơn)
-- =====================================================
create table if not exists public.order_logs (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  action      text not null,                         -- 'create', 'update_status', 'update_deposit', 'add_note'
  old_status  text,
  new_status  text,
  note        text,
  performed_by text default 'system',                -- 'admin' | 'customer' | 'system'
  created_at  timestamptz not null default now()
);

create index if not exists idx_order_logs_order on public.order_logs(order_id, created_at desc);

-- =====================================================
-- BẢNG: notifications (Đăng ký nhận tin đợt mới / SP mới)
-- =====================================================
create table if not exists public.notifications (
  id          uuid primary key default uuid_generate_v4(),
  contact     text not null,                         -- SĐT / Zalo / Email
  type        text not null default 'batch_open',    -- 'batch_open' | 'product_restock'
  target_id   text,                                  -- slug hoặc id sản phẩm/đợt
  is_sent     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists idx_notifications_contact on public.notifications(contact);

-- =====================================================
-- BẢNG: product_reviews (Đánh giá / feedback thực tế)
-- =====================================================
create table if not exists public.product_reviews (
  id          uuid primary key default uuid_generate_v4(),
  product_id  uuid not null references public.products(id) on delete cascade,
  author_name text not null,
  rating      int not null check (rating >= 1 and rating <= 5),
  content     text not null,
  images      text[] not null default '{}',
  is_approved boolean not null default false,        -- Admin duyệt mới hiển thị
  created_at  timestamptz not null default now()
);

create index if not exists idx_reviews_product on public.product_reviews(product_id) where is_approved = true;

-- =====================================================
-- Bổ sung trường cho orders & products
-- =====================================================
alter table public.orders 
  add column if not exists deleted_at timestamptz,
  add column if not exists deposit_at timestamptz,
  add column if not exists deposit_method text default 'bank_transfer',
  add column if not exists deposit_proof text,
  add column if not exists tracking_code text,        -- Mã vận đơn GHN / GHTK / Viettel Post
  add column if not exists carrier text;             -- 'GHN' | 'GHTK' | 'ViettelPost' | 'Grab'

alter table public.products 
  add column if not exists deleted_at timestamptz,
  add column if not exists weight_grams int default 200;

-- Index bổ sung cho tra cứu
create index if not exists idx_orders_code_lookup on public.orders(code);
create index if not exists idx_orders_phone_lookup on public.orders(customer_phone);

-- RLS cho bảng mới
alter table public.order_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.product_reviews enable row level security;

-- notifications: ai cũng có thể insert đăng ký
create policy "notifications_public_insert" on public.notifications for insert to anon, authenticated with check (true);
create policy "notifications_admin_all" on public.notifications for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- reviews: public chỉ đọc review đã duyệt, insert được
create policy "reviews_public_read" on public.product_reviews for select to anon, authenticated using (is_approved = true);
create policy "reviews_public_insert" on public.product_reviews for insert to anon, authenticated with check (true);
create policy "reviews_admin_all" on public.product_reviews for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- order_logs: chỉ admin xem
create policy "order_logs_admin_all" on public.order_logs for all to authenticated using (public.is_admin()) with check (public.is_admin());
