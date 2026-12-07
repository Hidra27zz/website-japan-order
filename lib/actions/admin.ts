'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/auth/session';
import { updateLocalUserOrder } from '@/lib/orders-local';
import { productSchema, batchSchema } from '@/lib/validators';
import { slugify } from '@/lib/utils';

export async function upsertProductAction(formData: unknown) {
  try {
    const parsed = productSchema.parse(formData);
    const slug = parsed.slug || slugify(parsed.name);

    if (!isSupabaseConfigured()) {
      revalidatePath('/admin/san-pham');
      revalidatePath('/san-pham');
      revalidatePath('/');
      return { ok: true, data: { ...parsed, slug } };
    }

    const { data, error } = await supabaseAdmin
      .from('products')
      .upsert({
        ...parsed,
        slug,
      })
      .select()
      .single();

    if (error) return { ok: false, error: error.message };

    revalidatePath('/admin/san-pham');
    revalidatePath('/san-pham');
    revalidatePath('/');
    return { ok: true, data };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Lỗi lưu sản phẩm' };
  }
}

export async function upsertBatchAction(formData: unknown) {
  try {
    const parsed = batchSchema.parse(formData);
    const slug = parsed.slug || slugify(parsed.title);

    if (!isSupabaseConfigured()) {
      revalidatePath('/admin/dot-order');
      revalidatePath('/dot-order');
      revalidatePath('/');
      return { ok: true, data: { ...parsed, slug } };
    }

    const { data, error } = await supabaseAdmin
      .from('order_batches')
      .upsert({
        ...parsed,
        slug,
      })
      .select()
      .single();

    if (error) return { ok: false, error: error.message };

    revalidatePath('/admin/dot-order');
    revalidatePath('/dot-order');
    revalidatePath('/');
    return { ok: true, data };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Lỗi lưu đợt gom hàng' };
  }
}

export async function updateOrderStatusAction(orderId: string, status: string, deposit?: number, note?: string) {
  try {
    const updatePayload: any = { status };
    if (deposit !== undefined) updatePayload.deposit = deposit;
    if (note !== undefined) updatePayload.admin_note = note;

    if (!isSupabaseConfigured()) {
      updateLocalUserOrder(orderId, updatePayload);
      revalidatePath('/admin/don-hang');
      revalidatePath('/tai-khoan');
      return { ok: true };
    }

    const { error } = await supabaseAdmin
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId);

    if (error) return { ok: false, error: error.message };

    revalidatePath('/admin/don-hang');
    revalidatePath('/tai-khoan');
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message };
  }
}
