'use server';

import { revalidatePath } from 'next/cache';
import { getAdminDbClient } from '@/lib/supabase/admin';
import { getAdminSession, isSupabaseConfigured, isVercelWithoutSupabase } from '@/lib/auth/session';
import { getLocalCmsData, saveLocalCmsData } from '@/lib/cms';
import type { PageSection, Policy, Faq, MenuItem, Popup } from '@/types/cms';

type ActionResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string };

const UNAUTHORIZED: ActionResult<never> = {
  ok: false,
  error: 'Bạn không có quyền thực hiện thao tác này.',
};

const VERCEL_MISSING_DB: ActionResult<never> = {
  ok: false,
  error:
    'Chưa cấu hình biến môi trường Supabase trên Vercel (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY). Vui lòng thêm trong Vercel → Settings → Environment Variables và Redeploy.',
};

function fail(err: unknown, fallback: string): ActionResult<never> {
  const msg = err instanceof Error ? err.message : fallback;
  return { ok: false, error: msg };
}

function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === 'string' ? v.trim() : '';
}

function optionalId(formData: FormData): string | null {
  const id = str(formData, 'id');
  return id ? id : null;
}

// 1. UPDATE PAGE SECTION
export async function updatePageSectionAction(params: {
  page: string;
  section_key: string;
  title?: string;
  content: Record<string, any>;
  is_active?: boolean;
}): Promise<ActionResult> {
  const admin = await getAdminSession();
  if (!admin) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const { page, section_key, title, content, is_active = true } = params;
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { data: existing, error: readErr } = await db
        .from('page_sections')
        .select('id, content')
        .eq('page', page)
        .eq('section_key', section_key)
        .maybeSingle();
      if (readErr) return { ok: false, error: readErr.message };

      if (existing) {
        await db.from('page_section_versions').insert({
          section_id: existing.id,
          content: existing.content,
          created_by: admin.id,
        });

        const { error } = await db
          .from('page_sections')
          .update({
            ...(title !== undefined ? { title: title || null } : {}),
            content,
            is_active,
            updated_by: admin.id,
            updated_at: now,
          })
          .eq('id', existing.id);
        if (error) return { ok: false, error: error.message };
      } else {
        const { error } = await db.from('page_sections').insert({
          page,
          section_key,
          title: title || null,
          content,
          is_active,
          updated_by: admin.id,
        });
        if (error) return { ok: false, error: error.message };
      }
    } else {
      const local = getLocalCmsData();
      const idx = (local.sections || []).findIndex(
        (s) => s.page === page && s.section_key === section_key
      );

      if (idx >= 0) {
        local.sections[idx] = {
          ...local.sections[idx],
          title: title !== undefined ? title : local.sections[idx].title,
          content,
          is_active,
          updated_at: now,
        };
      } else {
        const newSec: PageSection = {
          id: `sec-${page}-${section_key}-${Date.now()}`,
          page,
          section_key,
          title: title || null,
          content,
          is_active,
          display_order: (local.sections || []).length + 1,
          created_at: now,
          updated_at: now,
        };
        local.sections.push(newSec);
      }
      saveLocalCmsData({ sections: local.sections });
    }

    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (err) {
    return fail(err, 'Lỗi cập nhật section');
  }
}

// 2. UPSERT POLICY
export async function upsertPolicyAction(formData: FormData): Promise<ActionResult<Policy>> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const id = optionalId(formData);
    const slug = str(formData, 'slug').toLowerCase();
    const title = str(formData, 'title');
    const content_markdown = str(formData, 'content_markdown');
    const is_active = formData.get('is_active') === 'true';
    const display_order = parseInt(str(formData, 'display_order'), 10) || 0;
    const now = new Date().toISOString();

    if (!slug || !title || !content_markdown) {
      return { ok: false, error: 'Vui lòng điền đầy đủ tiêu đề, slug và nội dung.' };
    }
    if (!/^[a-z0-9-]+$/.test(slug)) {
      return { ok: false, error: 'Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang.' };
    }

    const payload = { slug, title, content_markdown, is_active, display_order, updated_at: now };

    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { data, error } = id
        ? await db.from('policies').update(payload).eq('id', id).select().single()
        : await db.from('policies').insert(payload).select().single();
      if (error) {
        if (error.code === '23505') return { ok: false, error: 'Slug chính sách đã tồn tại.' };
        return { ok: false, error: error.message };
      }
      revalidatePath('/', 'layout');
      revalidatePath('/admin/noi-dung/chinh-sach');
      return { ok: true, data: data as Policy };
    }

    const local = getLocalCmsData();
    let saved: Policy;
    if (id) {
      const idx = local.policies.findIndex((p) => p.id === id);
      saved = idx >= 0
        ? { ...local.policies[idx], ...payload }
        : { id, ...payload, created_at: now };
      if (idx >= 0) local.policies[idx] = saved;
    } else {
      saved = { id: `pol-${slug}-${Date.now()}`, ...payload, created_at: now };
      local.policies.push(saved);
    }
    saveLocalCmsData({ policies: local.policies });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/chinh-sach');
    return { ok: true, data: saved };
  } catch (err) {
    return fail(err, 'Lỗi cập nhật chính sách');
  }
}

// 3. DELETE POLICY
export async function deletePolicyAction(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { error } = await db.from('policies').delete().eq('id', id);
      if (error) return { ok: false, error: error.message };
    } else {
      const local = getLocalCmsData();
      local.policies = local.policies.filter((p) => p.id !== id);
      saveLocalCmsData({ policies: local.policies });
    }

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/chinh-sach');
    return { ok: true };
  } catch (err) {
    return fail(err, 'Lỗi xoá chính sách');
  }
}

// 4. UPSERT FAQ
export async function upsertFaqAction(formData: FormData): Promise<ActionResult<Faq>> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const id = optionalId(formData);
    const category = str(formData, 'category') || 'chung';
    const question = str(formData, 'question');
    const answer = str(formData, 'answer');
    const display_order = parseInt(str(formData, 'display_order'), 10) || 0;
    const is_active = formData.get('is_active') === 'true';
    const now = new Date().toISOString();

    if (!question || !answer) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ câu hỏi và câu trả lời.' };
    }

    const payload = { category, question, answer, display_order, is_active, updated_at: now };

    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { data, error } = id
        ? await db.from('faqs').update(payload).eq('id', id).select().single()
        : await db.from('faqs').insert(payload).select().single();
      if (error) return { ok: false, error: error.message };

      revalidatePath('/faq');
      revalidatePath('/admin/noi-dung/faq');
      return { ok: true, data: data as Faq };
    }

    const local = getLocalCmsData();
    let saved: Faq;
    if (id) {
      const idx = local.faqs.findIndex((f) => f.id === id);
      saved = idx >= 0
        ? { ...local.faqs[idx], ...payload }
        : { id, ...payload, created_at: now };
      if (idx >= 0) local.faqs[idx] = saved;
    } else {
      saved = { id: `faq-${Date.now()}`, ...payload, created_at: now };
      local.faqs.push(saved);
    }
    saveLocalCmsData({ faqs: local.faqs });

    revalidatePath('/faq');
    revalidatePath('/admin/noi-dung/faq');
    return { ok: true, data: saved };
  } catch (err) {
    return fail(err, 'Lỗi cập nhật FAQ');
  }
}

// 5. DELETE FAQ
export async function deleteFaqAction(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { error } = await db.from('faqs').delete().eq('id', id);
      if (error) return { ok: false, error: error.message };
    } else {
      const local = getLocalCmsData();
      local.faqs = local.faqs.filter((f) => f.id !== id);
      saveLocalCmsData({ faqs: local.faqs });
    }

    revalidatePath('/faq');
    revalidatePath('/admin/noi-dung/faq');
    return { ok: true };
  } catch (err) {
    return fail(err, 'Lỗi xoá FAQ');
  }
}

// 6. UPSERT MENU ITEM
export async function upsertMenuItemAction(formData: FormData): Promise<ActionResult<MenuItem>> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const id = optionalId(formData);
    const location = (str(formData, 'location') as 'header' | 'footer') || 'header';
    const label = str(formData, 'label');
    const url = str(formData, 'url');
    const target = (str(formData, 'target') as '_self' | '_blank') || '_self';
    const display_order = parseInt(str(formData, 'display_order'), 10) || 0;
    const is_active = formData.get('is_active') === 'true';
    const now = new Date().toISOString();

    if (!label || !url) {
      return { ok: false, error: 'Vui lòng nhập tên menu và đường dẫn.' };
    }

    const payload = { location, label, url, target, display_order, is_active };

    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { data, error } = id
        ? await db.from('menu_items').update(payload).eq('id', id).select().single()
        : await db.from('menu_items').insert(payload).select().single();
      if (error) return { ok: false, error: error.message };

      revalidatePath('/', 'layout');
      return { ok: true, data: data as MenuItem };
    }

    const local = getLocalCmsData();
    let saved: MenuItem;
    if (id) {
      const idx = local.menu_items.findIndex((m) => m.id === id);
      saved = idx >= 0
        ? { ...local.menu_items[idx], ...payload }
        : { id, ...payload, created_at: now };
      if (idx >= 0) local.menu_items[idx] = saved;
    } else {
      saved = { id: `menu-${Date.now()}`, ...payload, created_at: now };
      local.menu_items.push(saved);
    }
    saveLocalCmsData({ menu_items: local.menu_items });

    revalidatePath('/', 'layout');
    return { ok: true, data: saved };
  } catch (err) {
    return fail(err, 'Lỗi cập nhật menu');
  }
}

// 7. DELETE MENU ITEM
export async function deleteMenuItemAction(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { error } = await db.from('menu_items').delete().eq('id', id);
      if (error) return { ok: false, error: error.message };
    } else {
      const local = getLocalCmsData();
      local.menu_items = local.menu_items.filter((m) => m.id !== id);
      saveLocalCmsData({ menu_items: local.menu_items });
    }

    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (err) {
    return fail(err, 'Lỗi xoá menu');
  }
}

// 8. UPSERT POPUP
export async function upsertPopupAction(formData: FormData): Promise<ActionResult<Popup>> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const id = optionalId(formData);
    const title = str(formData, 'title');
    const type = (str(formData, 'type') as 'modal' | 'top_bar' | 'bottom_bar') || 'modal';
    const message = str(formData, 'message');
    const image_url = str(formData, 'image_url');
    const button_text = str(formData, 'button_text');
    const button_url = str(formData, 'button_url');
    const bg_color = str(formData, 'bg_color') || '#ffffff';
    const is_active = formData.get('is_active') === 'true';
    const frequency = (str(formData, 'frequency') as 'once' | 'every_session' | 'always') || 'once';
    const start_date = str(formData, 'start_date') ? new Date(str(formData, 'start_date')).toISOString() : null;
    const end_date = str(formData, 'end_date') ? new Date(str(formData, 'end_date')).toISOString() : null;
    const now = new Date().toISOString();

    if (!title || !message) {
      return { ok: false, error: 'Vui lòng nhập tiêu đề và nội dung thông báo.' };
    }

    const content = { message, image_url, button_text, button_url, bg_color };
    const payload = { title, type, content, is_active, frequency, start_date, end_date, updated_at: now };

    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { data, error } = id
        ? await db.from('popups').update(payload).eq('id', id).select().single()
        : await db.from('popups').insert(payload).select().single();
      if (error) return { ok: false, error: error.message };

      revalidatePath('/', 'layout');
      return { ok: true, data: data as Popup };
    }

    const local = getLocalCmsData();
    let saved: Popup;
    if (id) {
      const idx = local.popups.findIndex((p) => p.id === id);
      saved = idx >= 0
        ? { ...local.popups[idx], ...payload }
        : { id, ...payload, created_at: now };
      if (idx >= 0) local.popups[idx] = saved;
    } else {
      saved = { id: `pop-${Date.now()}`, ...payload, created_at: now };
      local.popups.push(saved);
    }
    saveLocalCmsData({ popups: local.popups });

    revalidatePath('/', 'layout');
    return { ok: true, data: saved };
  } catch (err) {
    return fail(err, 'Lỗi cập nhật popup');
  }
}

// 9. TOGGLE POPUP ACTIVE
export async function togglePopupAction(id: string, is_active: boolean): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const updated_at = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { error } = await db.from('popups').update({ is_active, updated_at }).eq('id', id);
      if (error) return { ok: false, error: error.message };
    } else {
      const local = getLocalCmsData();
      const p = local.popups.find((item) => item.id === id);
      if (p) {
        p.is_active = is_active;
        p.updated_at = updated_at;
        saveLocalCmsData({ popups: local.popups });
      }
    }

    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (err) {
    return fail(err, 'Lỗi thay đổi trạng thái');
  }
}

// 10. DELETE POPUP
export async function deletePopupAction(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    if (isSupabaseConfigured()) {
      const db = await getAdminDbClient();
      const { error } = await db.from('popups').delete().eq('id', id);
      if (error) return { ok: false, error: error.message };
    } else {
      const local = getLocalCmsData();
      local.popups = local.popups.filter((p) => p.id !== id);
      saveLocalCmsData({ popups: local.popups });
    }

    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (err) {
    return fail(err, 'Lỗi xoá popup');
  }
}
