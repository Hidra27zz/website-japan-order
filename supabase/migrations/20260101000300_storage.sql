-- Buckets Storage cho ảnh sản phẩm và cover đợt order
insert into storage.buckets (id, name, public)
values
  ('product-images', 'product-images', true),
  ('batch-covers', 'batch-covers', true)
on conflict (id) do nothing;

create policy "product_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('product-images', 'batch-covers'));

create policy "product_images_admin_write"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('product-images', 'batch-covers')
    and public.is_admin()
  );

create policy "product_images_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('product-images', 'batch-covers') and public.is_admin());

create policy "product_images_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('product-images', 'batch-covers') and public.is_admin());
