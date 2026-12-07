-- =====================================================
-- BUG-SEC-001 FIX: Liên kết đơn hàng với Auth User & siết RLS
-- =====================================================

-- 1. Thêm cột auth_user_id vào bảng customers & orders để phân định chủ sở hữu thực sự
alter table public.customers
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;

create index if not exists idx_customers_auth_user on public.customers(auth_user_id);

alter table public.orders
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null,
  add column if not exists customer_email text;

create index if not exists idx_orders_auth_user on public.orders(auth_user_id);

-- 2. Đảm bảo RLS đã được bật
alter table public.orders enable row level security;
alter table public.customers enable row level security;

-- 3. Cập nhật Policy bảng ORDERS:
--    - Khách đăng nhập CHỈ được xem đơn có auth_user_id = auth.uid()
--    - Anon KHÔNG được SELECT bảng orders trực tiếp
--    - Admin có toàn quyền
drop policy if exists "orders_customer_read_own" on public.orders;
create policy "orders_customer_read_own"
  on public.orders for select
  to authenticated
  using (auth_user_id = auth.uid());

drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert"
  on public.orders for insert
  to anon, authenticated
  with check (
    auth_user_id is null
    or auth_user_id = auth.uid()
  );

-- 4. Policy cho customers tự xem/sửa hồ sơ của mình (nếu dùng auth_user_id)
drop policy if exists "customers_own_read" on public.customers;
create policy "customers_own_read"
  on public.customers for select
  to authenticated
  using (auth_user_id = auth.uid());
