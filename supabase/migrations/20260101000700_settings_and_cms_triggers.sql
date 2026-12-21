-- Mở rộng quyền đọc public cho site_custom_content trong site_settings
-- và tự động cập nhật updated_at cho các bảng CMS

drop policy if exists "settings_public_read" on public.site_settings;
create policy "settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (key in ('shop_info', 'default_shipping_fee', 'site_custom_content'));

drop trigger if exists trg_page_sections_updated on public.page_sections;
create trigger trg_page_sections_updated
  before update on public.page_sections
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_policies_updated on public.policies;
create trigger trg_policies_updated
  before update on public.policies
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_faqs_updated on public.faqs;
create trigger trg_faqs_updated
  before update on public.faqs
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_popups_updated on public.popups;
create trigger trg_popups_updated
  before update on public.popups
  for each row execute function public.touch_updated_at();
