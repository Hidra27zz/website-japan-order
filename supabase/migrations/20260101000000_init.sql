-- =====================================================
-- EXTENSIONS
-- =====================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- =====================================================
-- BẢNG: products (sản phẩm)
-- =====================================================
create table public.products (
  id              uuid primary key default uuid_generate_v4(),
  slug            text not null unique,
  name            text not null,
  name_jp         text,
  short_desc      text,
  description     text,
  brand           text,
  origin          text default 'Nhật Bản',
  category        text not null,
  images          text[] not null default '{}',
  specs           jsonb not null default '{}'::jsonb,
  is_active       boolean not null default true,
  is_featured     boolean not null default false,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_products_category on public.products(category) where is_active = true;
create index idx_products_featured on public.products(is_featured) where is_active = true;
create index idx_products_slug on public.products(slug);
create index idx_products_name_trgm on public.products using gin(name gin_trgm_ops);

-- =====================================================
-- BẢNG: order_batches (đợt order)
-- =====================================================
create type batch_status as enum ('draft', 'open', 'closed', 'completed', 'cancelled');

create table public.order_batches (
  id               uuid primary key default uuid_generate_v4(),
  slug             text not null unique,
  title            text not null,
  description      text,
  cover_image      text,
  open_at          timestamptz not null,
  close_at         timestamptz not null,
  expected_arrival timestamptz,
  status           batch_status not null default 'draft',
  shipping_note    text,
  exchange_rate    numeric(10,2),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint valid_time check (close_at > open_at)
);

create index idx_batches_status on public.order_batches(status);
create index idx_batches_open on public.order_batches(open_at desc);

-- =====================================================
-- BẢNG: batch_products (gán sản phẩm vào đợt)
-- =====================================================
create table public.batch_products (
  id              uuid primary key default uuid_generate_v4(),
  batch_id        uuid not null references public.order_batches(id) on delete cascade,
  product_id      uuid not null references public.products(id) on delete cascade,
  price_jpy       int,
  price_vnd       int,
  stock_limit     int,
  note            text,
  sort_order      int not null default 0,
  is_available    boolean not null default true,
  created_at      timestamptz not null default now(),
  unique (batch_id, product_id)
);

create index idx_batch_products_batch on public.batch_products(batch_id);

-- =====================================================
-- BẢNG: customers (khách hàng — admin quản lý)
-- =====================================================
create table public.customers (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  phone           text,
  zalo            text,
  facebook        text,
  address         text,
  note            text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_customers_phone on public.customers(phone);

-- =====================================================
-- BẢNG: orders (đơn hàng)
-- =====================================================
create type order_status as enum (
  'new',
  'confirmed',
  'deposited',
  'ordered',
  'shipping',
  'arrived',
  'done',
  'cancelled'
);

create table public.orders (
  id              uuid primary key default uuid_generate_v4(),
  code            text not null unique,
  customer_id     uuid references public.customers(id) on delete set null,
  batch_id        uuid references public.order_batches(id) on delete set null,
  customer_name   text not null,
  customer_phone  text,
  customer_zalo   text,
  items           jsonb not null default '[]'::jsonb,
  subtotal        int not null default 0,
  shipping_fee    int not null default 0,
  total           int not null default 0,
  deposit         int not null default 0,
  status          order_status not null default 'new',
  admin_note      text,
  source          text default 'web',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_orders_status on public.orders(status);
create index idx_orders_batch on public.orders(batch_id);
create index idx_orders_customer on public.orders(customer_id);
create index idx_orders_created on public.orders(created_at desc);

create sequence order_code_seq start 1;

-- =====================================================
-- BẢNG: chat_rooms & messages
-- =====================================================
create table public.chat_rooms (
  id               uuid primary key default uuid_generate_v4(),
  guest_token      text not null unique,
  guest_name       text,
  customer_id      uuid references public.customers(id) on delete set null,
  last_message_at  timestamptz not null default now(),
  unread_for_admin int not null default 0,
  unread_for_guest int not null default 0,
  is_archived      boolean not null default false,
  created_at       timestamptz not null default now()
);

create index idx_chat_rooms_last on public.chat_rooms(last_message_at desc) where is_archived = false;

create table public.messages (
  id              uuid primary key default uuid_generate_v4(),
  room_id         uuid not null references public.chat_rooms(id) on delete cascade,
  sender_type     text not null check (sender_type in ('guest', 'admin')),
  sender_name     text,
  content         text not null,
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);

create index idx_messages_room on public.messages(room_id, created_at asc);

-- =====================================================
-- BẢNG: contact_messages (form liên hệ)
-- =====================================================
create table public.contact_messages (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  phone           text,
  email           text,
  content         text not null,
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);

-- =====================================================
-- BẢNG: site_settings (cấu hình shop)
-- =====================================================
create table public.site_settings (
  key             text primary key,
  value           jsonb not null,
  updated_at      timestamptz not null default now()
);

insert into public.site_settings (key, value) values
  ('shop_info', '{"name":"みせ — Hàng Nhật chọn lọc","phone":"0901 234 567","zalo":"0901 234 567","facebook":"https://facebook.com/mise.japangoods","address":"Quận 1, TP. Hồ Chí Minh","bank_account":"Vietcombank - 0123456789 - NGUYEN THI MINH"}'::jsonb),
  ('default_shipping_fee', '{"amount": 30000}'::jsonb);
