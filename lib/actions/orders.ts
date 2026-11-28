'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { orderFormSchema, contactSchema } from '@/lib/validators';

export async function createPublicOrder(formData: unknown) {
  try {
    const parsed = orderFormSchema.parse(formData);

    const subtotal = parsed.items.reduce(
      (sum, item) => sum + item.price_vnd * item.qty,
      0
    );
    const total = subtotal + parsed.shipping_fee;

    // 1. Thêm hoặc cập nhật khách hàng nếu có SĐT
    let customerId: string | null = null;
    if (parsed.customer_phone) {
      const { data: existingCustomer } = await supabaseAdmin
        .from('customers')
        .select('id')
        .eq('phone', parsed.customer_phone)
        .maybeSingle();

      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        const { data: newCustomer } = await supabaseAdmin
          .from('customers')
          .insert({
            name: parsed.customer_name,
            phone: parsed.customer_phone,
            zalo: parsed.customer_zalo || parsed.customer_phone,
            address: parsed.address,
          })
          .select('id')
          .single();

        if (newCustomer) {
          customerId = newCustomer.id;
        }
      }
    }

    // 2. Tạo đơn hàng
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .insert({
        customer_id: customerId,
        batch_id: parsed.batch_id || null,
        customer_name: parsed.customer_name,
        customer_phone: parsed.customer_phone,
        customer_zalo: parsed.customer_zalo,
        items: parsed.items,
        subtotal,
        shipping_fee: parsed.shipping_fee,
        total,
        deposit: 0,
        status: 'new',
        admin_note: parsed.admin_note,
        source: 'web',
      })
      .select()
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath('/admin/don-hang');
    return { ok: true, order };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Lỗi xử lý đơn hàng' };
  }
}

export async function submitContact(formData: unknown) {
  try {
    const parsed = contactSchema.parse(formData);
    const { error } = await supabaseAdmin
      .from('contact_messages')
      .insert(parsed);

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Lỗi gửi tin nhắn' };
  }
}
