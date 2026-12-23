'use server';

import { revalidatePath } from 'next/cache';
import { getAdminDbClient } from '@/lib/supabase/admin';
import { getAdminSession, isSupabaseConfigured, isVercelWithoutSupabase } from '@/lib/auth/session';
import { updateLocalUserOrder } from '@/lib/orders-local';
import {
  upsertLocalProduct,
  upsertLocalBatch,
  deleteLocalProduct,
  deleteLocalBatch,
  updateLocalCustomer,
} from '@/lib/admin-local';
import { productSchema, batchSchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';
import { ORDER_STATUSES } from '@/lib/constants';

type ActionResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string };

const UNAUTHORIZED: ActionResult = {
  ok: false,
  error: 'Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.',
};

const VERCEL_MISSING_DB: ActionResult = {
  ok: false,
  error:
    'Chưa cấu hình biến môi trường Supabase trên Vercel (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY). Vui lòng thêm trong Vercel → Settings → Environment Variables và Redeploy.',
};

function errorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'issues' in err) {
    const issues = (err as { issues: { message: string }[] }).issues;
    if (Array.isArray(issues) && issues.length > 0) return issues[0].message;
  }
  return err instanceof Error ? err.message : fallback;
}

function revalidateProductPaths(id?: string, slug?: string) {
  revalidatePath('/admin', 'layout');
  revalidatePath('/admin/san-pham');
  if (id) revalidatePath(`/admin/san-pham/${id}`);
  revalidatePath('/san-pham');
  if (slug) revalidatePath(`/san-pham/${slug}`);
  revalidatePath('/dot-order', 'layout');
  revalidatePath('/dat-hang');
  revalidatePath('/');
}

function revalidateBatchPaths(id?: string, slug?: string) {
  revalidatePath('/admin', 'layout');
  revalidatePath('/admin/dot-order');
  if (id) {
    revalidatePath(`/admin/dot-order/${id}`);
    revalidatePath(`/admin/dot-order/${id}/san-pham`);
  }
  revalidatePath('/dot-order');
  if (slug) revalidatePath(`/dot-order/${slug}`);
  revalidatePath('/dat-hang');
  revalidatePath('/');
}

// ───────────────────────── PRODUCTS ─────────────────────────
export async function upsertProductAction(formData: unknown): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const parsed = productSchema.parse(formData);
    const slug = (parsed.slug || slugify(parsed.name)).trim().toLowerCase();

    if (!isSupabaseConfigured()) {
      const saved = upsertLocalProduct({ ...parsed, slug });
      revalidateProductPaths(saved.id, saved.slug);
      return { ok: true, data: saved };
    }

    const db = await getAdminDbClient();
    const { id, ...rest } = parsed;
    const payload = { ...rest, slug };

    const query = id
      ? db.from('products').update(payload).eq('id', id)
      : db.from('products').insert(payload);

    const { data, error } = await query.select().single();

    if (error) {
      if (error.code === '23505') {
        return { ok: false, error: 'Đường dẫn (slug) sản phẩm đã tồn tại, vui lòng đổi tên hoặc slug khác.' };
      }
      return { ok: false, error: error.message };
    }

    revalidateProductPaths(data.id, data.slug);
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi lưu sản phẩm') };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    if (!isSupabaseConfigured()) {
      deleteLocalProduct(id);
      revalidateProductPaths(id);
      return { ok: true };
    }

    const db = await getAdminDbClient();
    const { error } = await db.from('products').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidateProductPaths(id);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi xoá sản phẩm') };
  }
}

// ───────────────────────── BATCHES ─────────────────────────
export async function upsertBatchAction(formData: unknown): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    const parsed = batchSchema.parse(formData);
    const slug = (parsed.slug || slugify(parsed.title)).trim().toLowerCase();

    if (new Date(parsed.close_at).getTime() <= new Date(parsed.open_at).getTime()) {
      return { ok: false, error: 'Ngày chốt đơn phải sau ngày mở đơn.' };
    }

    const normalized = {
      ...parsed,
      slug,
      cover_image: parsed.cover_image || null,
      expected_arrival: parsed.expected_arrival || null,
    };

    if (!isSupabaseConfigured()) {
      const saved = upsertLocalBatch(normalized);
      revalidateBatchPaths(saved.id, saved.slug);
      return { ok: true, data: saved };
    }

    const db = await getAdminDbClient();
    const { id, ...payload } = normalized;
    const query = id
      ? db.from('order_batches').update(payload).eq('id', id)
      : db.from('order_batches').insert(payload);

    const { data, error } = await query.select().single();

    if (error) {
      if (error.code === '23505') {
        return { ok: false, error: 'Đường dẫn (slug) của đợt đã tồn tại.' };
      }
      return { ok: false, error: error.message };
    }

    revalidateBatchPaths(data.id, data.slug);
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi lưu đợt gom hàng') };
  }
}

export async function deleteBatchAction(id: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  try {
    if (!isSupabaseConfigured()) {
      deleteLocalBatch(id);
      revalidateBatchPaths(id);
      return { ok: true };
    }

    const db = await getAdminDbClient();
    const { error } = await db.from('order_batches').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };

    revalidateBatchPaths(id);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi xoá đợt gom hàng') };
  }
}

export async function upsertBatchProductAction(input: {
  batch_id: string;
  product_id: string;
  price_jpy?: number | null;
  price_vnd?: number | null;
  stock_limit?: number | null;
  note?: string | null;
  is_available?: boolean;
}): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!isSupabaseConfigured()) {
    return isVercelWithoutSupabase()
      ? VERCEL_MISSING_DB
      : { ok: false, error: 'Tính năng gán sản phẩm cần kết nối cơ sở dữ liệu Supabase.' };
  }

  try {
    const toInt = (v: number | null | undefined) =>
      v === null || v === undefined || Number.isNaN(Number(v)) ? null : Math.max(0, Math.round(Number(v)));

    const db = await getAdminDbClient();
    const { data, error } = await db
      .from('batch_products')
      .upsert(
        {
          batch_id: input.batch_id,
          product_id: input.product_id,
          price_jpy: toInt(input.price_jpy),
          price_vnd: toInt(input.price_vnd),
          stock_limit: toInt(input.stock_limit),
          note: input.note?.trim() || null,
          is_available: input.is_available ?? true,
        },
        { onConflict: 'batch_id,product_id' }
      )
      .select()
      .single();

    if (error) return { ok: false, error: error.message };

    revalidateBatchPaths(input.batch_id);
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi gán sản phẩm vào đợt') };
  }
}

export async function removeBatchProductAction(batchId: string, productId: string): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (!isSupabaseConfigured()) {
    return isVercelWithoutSupabase()
      ? VERCEL_MISSING_DB
      : { ok: false, error: 'Tính năng gán sản phẩm cần kết nối cơ sở dữ liệu Supabase.' };
  }

  const db = await getAdminDbClient();
  const { error } = await db
    .from('batch_products')
    .delete()
    .eq('batch_id', batchId)
    .eq('product_id', productId);

  if (error) return { ok: false, error: error.message };

  revalidateBatchPaths(batchId);
  return { ok: true };
}

// ───────────────────────── ORDERS ─────────────────────────
export async function updateOrderStatusAction(
  orderId: string,
  status: string,
  deposit?: number,
  note?: string
): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  if (!ORDER_STATUSES.includes(status)) {
    return { ok: false, error: 'Trạng thái đơn hàng không hợp lệ.' };
  }

  try {
    const updatePayload: Record<string, unknown> = { status };
    if (deposit !== undefined && !Number.isNaN(deposit)) {
      updatePayload.deposit = Math.max(0, Math.round(deposit));
    }
    if (note !== undefined) updatePayload.admin_note = note.trim() || null;

    if (!isSupabaseConfigured()) {
      updateLocalUserOrder(orderId, updatePayload);
      revalidatePath('/admin', 'layout');
      revalidatePath('/tai-khoan');
      return { ok: true };
    }

    const db = await getAdminDbClient();
    const { data: current } = await db
      .from('orders')
      .select('status')
      .eq('id', orderId)
      .maybeSingle();

    const { data, error } = await db
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId)
      .select('id')
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data) return { ok: false, error: 'Không tìm thấy đơn hàng.' };

    await db.from('order_logs').insert({
      order_id: orderId,
      action: current?.status !== status ? 'update_status' : 'update_info',
      old_status: current?.status ?? null,
      new_status: status,
      note: note?.trim() || null,
      performed_by: 'admin',
    });

    revalidatePath('/admin', 'layout');
    revalidatePath('/tai-khoan');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi cập nhật đơn hàng') };
  }
}

// ───────────────────────── CUSTOMERS ─────────────────────────
export async function updateCustomerAdminAction(
  id: string,
  input: {
    name: string;
    phone?: string | null;
    zalo?: string | null;
    facebook?: string | null;
    address?: string | null;
    note?: string | null;
  }
): Promise<ActionResult> {
  if (!(await getAdminSession())) return UNAUTHORIZED;
  if (isVercelWithoutSupabase()) return VERCEL_MISSING_DB;

  if (!input.name?.trim()) {
    return { ok: false, error: 'Tên khách hàng không được để trống.' };
  }

  try {
    const patch = {
      name: input.name.trim(),
      phone: input.phone?.trim() || null,
      zalo: input.zalo?.trim() || null,
      facebook: input.facebook?.trim() || null,
      address: input.address?.trim() || null,
      note: input.note?.trim() || null,
    };

    if (!isSupabaseConfigured()) {
      updateLocalCustomer(id, patch);
      revalidatePath('/admin/khach-hang');
      revalidatePath(`/admin/khach-hang/${id}`);
      return { ok: true };
    }

    const db = await getAdminDbClient();
    const { data, error } = await db
      .from('customers')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) return { ok: false, error: error.message };

    revalidatePath('/admin/khach-hang');
    revalidatePath(`/admin/khach-hang/${id}`);
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: errorMessage(err, 'Lỗi cập nhật khách hàng') };
  }
}
