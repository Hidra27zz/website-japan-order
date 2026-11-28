-- Trigger cập nhật updated_at
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_products_updated
  before update on public.products
  for each row execute function public.touch_updated_at();

create trigger trg_batches_updated
  before update on public.order_batches
  for each row execute function public.touch_updated_at();

create trigger trg_orders_updated
  before update on public.orders
  for each row execute function public.touch_updated_at();

create trigger trg_customers_updated
  before update on public.customers
  for each row execute function public.touch_updated_at();

-- Sinh code đơn tự động: DH2026-0001
create or replace function public.generate_order_code()
returns trigger as $$
begin
  if new.code is null or new.code = '' then
    new.code := 'DH' || to_char(now(), 'YYYY') || '-' || lpad(nextval('order_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_orders_code
  before insert on public.orders
  for each row execute function public.generate_order_code();

-- Tự update last_message_at & unread counters
create or replace function public.on_new_message()
returns trigger as $$
begin
  update public.chat_rooms
  set last_message_at = new.created_at,
      unread_for_admin = case when new.sender_type = 'guest'
                              then unread_for_admin + 1
                              else unread_for_admin end,
      unread_for_guest = case when new.sender_type = 'admin'
                              then unread_for_guest + 1
                              else unread_for_guest end
  where id = new.room_id;
  return new;
end;
$$ language plpgsql;

create trigger trg_on_new_message
  after insert on public.messages
  for each row execute function public.on_new_message();

-- View tổng hợp cho dashboard admin
create or replace view public.dashboard_stats as
select
  (select count(*) from public.order_batches where status = 'open') as open_batches,
  (select count(*) from public.orders where status = 'new') as new_orders,
  (select count(*) from public.chat_rooms where unread_for_admin > 0 and is_archived = false) as unread_chats,
  (select count(*) from public.orders where created_at::date = current_date) as orders_today;

-- Bật Realtime cho bảng messages và chat_rooms
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.chat_rooms;
