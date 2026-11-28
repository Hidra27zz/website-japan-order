-- Bật RLS tất cả bảng
alter table public.products enable row level security;
alter table public.order_batches enable row level security;
alter table public.batch_products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.messages enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

-- ============ Helper: kiểm tra admin ============
create or replace function public.is_admin()
returns boolean as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$ language sql stable;

-- ============ PRODUCTS ============
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (is_active = true);

create policy "products_admin_all"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============ ORDER_BATCHES ============
create policy "batches_public_read"
  on public.order_batches for select
  to anon, authenticated
  using (status in ('open', 'closed', 'completed'));

create policy "batches_admin_all"
  on public.order_batches for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============ BATCH_PRODUCTS ============
create policy "batch_products_public_read"
  on public.batch_products for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.order_batches b
      where b.id = batch_id
        and b.status in ('open', 'closed', 'completed')
    )
  );

create policy "batch_products_admin_all"
  on public.batch_products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============ CUSTOMERS (chỉ admin) ============
create policy "customers_admin_all"
  on public.customers for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============ ORDERS ============
create policy "orders_public_insert"
  on public.orders for insert
  to anon, authenticated
  with check (true);

create policy "orders_admin_all"
  on public.orders for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============ CHAT ============
create policy "chat_rooms_guest_insert"
  on public.chat_rooms for insert
  to anon, authenticated
  with check (true);

create policy "chat_rooms_guest_read"
  on public.chat_rooms for select
  to anon, authenticated
  using (
    guest_token = current_setting('request.headers', true)::json ->> 'x-guest-token'
    or public.is_admin()
  );

create policy "chat_rooms_guest_update"
  on public.chat_rooms for update
  to anon, authenticated
  using (
    guest_token = current_setting('request.headers', true)::json ->> 'x-guest-token'
    or public.is_admin()
  );

create policy "messages_guest_read"
  on public.messages for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.chat_rooms r
      where r.id = room_id
        and (
          r.guest_token = current_setting('request.headers', true)::json ->> 'x-guest-token'
          or public.is_admin()
        )
    )
  );

create policy "messages_guest_insert"
  on public.messages for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.chat_rooms r
      where r.id = room_id
        and (
          r.guest_token = current_setting('request.headers', true)::json ->> 'x-guest-token'
          or public.is_admin()
        )
    )
  );

-- ============ CONTACT ============
create policy "contact_public_insert"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

create policy "contact_admin_all"
  on public.contact_messages for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============ SETTINGS ============
create policy "settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (key in ('shop_info', 'default_shipping_fee'));

create policy "settings_admin_all"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
