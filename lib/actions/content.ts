'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getAdminSession, isSupabaseConfigured } from '@/lib/auth/session';
import { getLocalCmsData, saveLocalCmsData } from '@/lib/cms';
import type { PageSection, Policy, Faq, MenuItem, Popup } from '@/types/cms';

// 1. UPDATE PAGE SECTION
export async function updatePageSectionAction(params: {
  page: string;
  section_key: string;
  title?: string;
  content: Record<string, any>;
  is_active?: boolean;
}) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    const { page, section_key, title, content, is_active = true } = params;
    const now = new Date().toISOString();

    // 1. Update in Supabase if connected
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        
        // Get existing section
        const { data: existing } = await supabase
          .from('page_sections')
          .select('id, content')
          .eq('page', page)
          .eq('section_key', section_key)
          .maybeSingle();

        if (existing) {
          await supabase.from('page_section_versions').insert({
            section_id: existing.id,
            content: existing.content,
            created_by: admin.id,
          });

          await supabase
            .from('page_sections')
            .update({
              title: title || null,
              content,
              is_active,
              updated_at: now,
            })
            .eq('id', existing.id);
        } else {
          await supabase.from('page_sections').insert({
            page,
            section_key,
            title: title || null,
            content,
            is_active,
            created_at: now,
            updated_at: now,
          });
        }
      } catch {}
    }

    // 2. Always persist locally for development mode
    const local = getLocalCmsData();
    const idx = (local.sections || []).findIndex(
      (s) => s.page === page && s.section_key === section_key
    );

    if (idx >= 0) {
      local.sections[idx] = {
        ...local.sections[idx],
        title: title !== undefined ? title : local.sections[idx].title,
        content,
        is_active: is_active !== undefined ? is_active : local.sections[idx].is_active,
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

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/trang-chu');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật section';
    return { ok: false, error: msg };
  }
}

// 2. UPSERT POLICY
export async function upsertPolicyAction(formData: FormData) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    const id = formData.get('id') as string | null;
    const slug = (formData.get('slug') as string).trim().toLowerCase();
    const title = (formData.get('title') as string).trim();
    const content_markdown = (formData.get('content_markdown') as string).trim();
    const is_active = formData.get('is_active') === 'true';
    const display_order = parseInt(formData.get('display_order') as string, 10) || 0;
    const now = new Date().toISOString();

    if (!slug || !title || !content_markdown) {
      return { ok: false, error: 'Vui lòng điền đầy đủ tiêu đề, slug và nội dung.' };
    }

    // Try Supabase
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        if (id) {
          await supabase
            .from('policies')
            .update({ slug, title, content_markdown, is_active, display_order, updated_at: now })
            .eq('id', id);
        } else {
          await supabase
            .from('policies')
            .insert({ slug, title, content_markdown, is_active, display_order, created_at: now, updated_at: now });
        }
      } catch {}
    }

    // Local file fallback
    const local = getLocalCmsData();
    if (id) {
      const idx = local.policies.findIndex((p) => p.id === id);
      if (idx >= 0) {
        local.policies[idx] = { ...local.policies[idx], slug, title, content_markdown, is_active, display_order, updated_at: now };
      }
    } else {
      const newPolicy: Policy = {
        id: `pol-${slug}-${Date.now()}`,
        slug,
        title,
        content_markdown,
        is_active,
        display_order,
        created_at: now,
        updated_at: now,
      };
      local.policies.push(newPolicy);
    }
    saveLocalCmsData({ policies: local.policies });

    revalidatePath('/chinh-sach', 'layout');
    revalidatePath(`/chinh-sach/${slug}`);
    revalidatePath('/admin/noi-dung/chinh-sach');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật chính sách';
    return { ok: false, error: msg };
  }
}

// 3. DELETE POLICY
export async function deletePolicyAction(id: string) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        await supabase.from('policies').delete().eq('id', id);
      } catch {}
    }

    const local = getLocalCmsData();
    local.policies = local.policies.filter((p) => p.id !== id);
    saveLocalCmsData({ policies: local.policies });

    revalidatePath('/chinh-sach', 'layout');
    revalidatePath('/admin/noi-dung/chinh-sach');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi xoá chính sách';
    return { ok: false, error: msg };
  }
}

// 4. UPSERT FAQ
export async function upsertFaqAction(formData: FormData) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    const id = formData.get('id') as string | null;
    const category = (formData.get('category') as string) || 'chung';
    const question = (formData.get('question') as string).trim();
    const answer = (formData.get('answer') as string).trim();
    const display_order = parseInt(formData.get('display_order') as string, 10) || 0;
    const is_active = formData.get('is_active') === 'true';
    const now = new Date().toISOString();

    if (!question || !answer) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ câu hỏi và câu trả lời.' };
    }

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        if (id) {
          await supabase
            .from('faqs')
            .update({ category, question, answer, display_order, is_active, updated_at: now })
            .eq('id', id);
        } else {
          await supabase
            .from('faqs')
            .insert({ category, question, answer, display_order, is_active, created_at: now, updated_at: now });
        }
      } catch {}
    }

    const local = getLocalCmsData();
    if (id) {
      const idx = local.faqs.findIndex((f) => f.id === id);
      if (idx >= 0) {
        local.faqs[idx] = { ...local.faqs[idx], category, question, answer, display_order, is_active, updated_at: now };
      }
    } else {
      const newFaq: Faq = {
        id: `faq-${Date.now()}`,
        category,
        question,
        answer,
        display_order,
        is_active,
        created_at: now,
        updated_at: now,
      };
      local.faqs.push(newFaq);
    }
    saveLocalCmsData({ faqs: local.faqs });

    revalidatePath('/faq');
    revalidatePath('/admin/noi-dung/faq');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật FAQ';
    return { ok: false, error: msg };
  }
}

// 5. DELETE FAQ
export async function deleteFaqAction(id: string) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        await supabase.from('faqs').delete().eq('id', id);
      } catch {}
    }

    const local = getLocalCmsData();
    local.faqs = local.faqs.filter((f) => f.id !== id);
    saveLocalCmsData({ faqs: local.faqs });

    revalidatePath('/faq');
    revalidatePath('/admin/noi-dung/faq');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi xoá FAQ';
    return { ok: false, error: msg };
  }
}

// 6. UPSERT MENU ITEM
export async function upsertMenuItemAction(formData: FormData) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    const id = formData.get('id') as string | null;
    const location = (formData.get('location') as 'header' | 'footer') || 'header';
    const label = (formData.get('label') as string).trim();
    const url = (formData.get('url') as string).trim();
    const target = (formData.get('target') as '_self' | '_blank') || '_self';
    const display_order = parseInt(formData.get('display_order') as string, 10) || 0;
    const is_active = formData.get('is_active') === 'true';
    const now = new Date().toISOString();

    if (!label || !url) {
      return { ok: false, error: 'Vui lòng nhập tên menu và đường dẫn.' };
    }

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        if (id) {
          await supabase
            .from('menu_items')
            .update({ location, label, url, target, display_order, is_active })
            .eq('id', id);
        } else {
          await supabase
            .from('menu_items')
            .insert({ location, label, url, target, display_order, is_active, created_at: now });
        }
      } catch {}
    }

    const local = getLocalCmsData();
    if (id) {
      const idx = local.menu_items.findIndex((m) => m.id === id);
      if (idx >= 0) {
        local.menu_items[idx] = { ...local.menu_items[idx], location, label, url, target, display_order, is_active };
      }
    } else {
      const newItem: MenuItem = {
        id: `menu-${Date.now()}`,
        location,
        label,
        url,
        target,
        display_order,
        is_active,
        created_at: now,
      };
      local.menu_items.push(newItem);
    }
    saveLocalCmsData({ menu_items: local.menu_items });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/menu');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật menu';
    return { ok: false, error: msg };
  }
}

// 7. DELETE MENU ITEM
export async function deleteMenuItemAction(id: string) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        await supabase.from('menu_items').delete().eq('id', id);
      } catch {}
    }

    const local = getLocalCmsData();
    local.menu_items = local.menu_items.filter((m) => m.id !== id);
    saveLocalCmsData({ menu_items: local.menu_items });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/menu');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi xoá menu';
    return { ok: false, error: msg };
  }
}

// 8. UPSERT POPUP
export async function upsertPopupAction(formData: FormData) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    const id = formData.get('id') as string | null;
    const title = (formData.get('title') as string).trim();
    const type = (formData.get('type') as 'modal' | 'top_bar' | 'bottom_bar') || 'modal';
    const message = (formData.get('message') as string).trim();
    const image_url = (formData.get('image_url') as string) || '';
    const button_text = (formData.get('button_text') as string) || '';
    const button_url = (formData.get('button_url') as string) || '';
    const bg_color = (formData.get('bg_color') as string) || '#ffffff';
    const is_active = formData.get('is_active') === 'true';
    const frequency = (formData.get('frequency') as 'once' | 'every_session' | 'always') || 'once';
    const start_date = (formData.get('start_date') as string) || null;
    const end_date = (formData.get('end_date') as string) || null;
    const now = new Date().toISOString();

    if (!title || !message) {
      return { ok: false, error: 'Vui lòng nhập tiêu đề và nội dung thông báo.' };
    }

    const content = { message, image_url, button_text, button_url, bg_color };

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        if (id) {
          await supabase
            .from('popups')
            .update({ title, type, content, is_active, frequency, start_date, end_date, updated_at: now })
            .eq('id', id);
        } else {
          await supabase
            .from('popups')
            .insert({ title, type, content, is_active, frequency, start_date, end_date, created_at: now, updated_at: now });
        }
      } catch {}
    }

    const local = getLocalCmsData();
    if (id) {
      const idx = local.popups.findIndex((p) => p.id === id);
      if (idx >= 0) {
        local.popups[idx] = { ...local.popups[idx], title, type, content, is_active, frequency, start_date, end_date, updated_at: now };
      }
    } else {
      const newPopup: Popup = {
        id: `pop-${Date.now()}`,
        title,
        type,
        content,
        is_active,
        frequency,
        start_date,
        end_date,
        created_at: now,
        updated_at: now,
      };
      local.popups.push(newPopup);
    }
    saveLocalCmsData({ popups: local.popups });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/popup');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật popup';
    return { ok: false, error: msg };
  }
}

// 9. TOGGLE POPUP ACTIVE
export async function togglePopupAction(id: string, is_active: boolean) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        await supabase.from('popups').update({ is_active, updated_at: new Date().toISOString() }).eq('id', id);
      } catch {}
    }

    const local = getLocalCmsData();
    const p = local.popups.find((item) => item.id === id);
    if (p) {
      p.is_active = is_active;
      p.updated_at = new Date().toISOString();
      saveLocalCmsData({ popups: local.popups });
    }

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/popup');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi thay đổi trạng thái';
    return { ok: false, error: msg };
  }
}

// 10. DELETE POPUP
export async function deletePopupAction(id: string) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        await supabase.from('popups').delete().eq('id', id);
      } catch {}
    }

    const local = getLocalCmsData();
    local.popups = local.popups.filter((p) => p.id !== id);
    saveLocalCmsData({ popups: local.popups });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/noi-dung/popup');
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi xoá popup';
    return { ok: false, error: msg };
  }
}
