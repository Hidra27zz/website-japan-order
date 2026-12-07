'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getCustomerSession, isSupabaseConfigured } from '@/lib/auth/session';
import {
  SEED_DEMO_ORDERS,
  readLocalUserOrders,
  appendLocalUserOrder,
} from '@/lib/orders-local';
import { orderFormSchema, contactSchema } from '@/lib/validators';
import { notifyTelegram } from '@/lib/telegram';
import { formatVND } from '@/lib/utils';
import { checkRateLimit } from '@/lib/rate-limit';
import type { Order } from '@/types';

export async function createPublicOrder(formData: unknown) {
  try {
    const parsed = orderFormSchema.parse(formData);
    const session = await getCustomerSession();

    // Rate limit: tối đa 5 đơn / 5 phút trên 1 SĐT để chống spam bot
    const { allowed } = checkRateLimit(`order_${parsed.customer_phone}`, 5, 5 * 60 * 1000);
    if (!allowed) {
      return { ok: false, error: 'Bạn đã gửi nhiều đơn liên tục. Vui lòng đợi trong giây lát hoặc liên hệ hotline.' };
    }

    const subtotal = parsed.items.reduce(
      (sum, item) => sum + item.price_vnd * item.qty,
      0
    );
    const total = subtotal + parsed.shipping_fee;

    // Chế độ local khi chưa cấu hình Supabase -> lưu vào data/orders.json gắn đúng auth_user_id
    if (!isSupabaseConfigured()) {
      const existingCount = readLocalUserOrders().length + 10;
      const now = new Date().toISOString();
      const code = `DH2026-${String(existingCount + 1).padStart(4, '0')}`;
      const localOrder: Order = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        code,
        customer_id: session?.id || null,
        auth_user_id: session?.id || null,
        customer_email: session?.email || null,
        batch_id: parsed.batch_id || null,
        customer_name: parsed.customer_name,
        customer_phone: parsed.customer_phone,
        customer_zalo: parsed.customer_zalo || parsed.customer_phone,
        items: parsed.items,
        subtotal,
        shipping_fee: parsed.shipping_fee,
        total,
        deposit: 0,
        status: 'new',
        admin_note: parsed.admin_note || null,
        source: 'web',
        created_at: now,
        updated_at: now,
      };

      appendLocalUserOrder(localOrder);
      revalidatePath('/tai-khoan');
      revalidatePath('/admin/don-hang');
      return { ok: true, order: localOrder };
    }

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
            ...(session?.id ? { auth_user_id: session.id } : {}),
          })
          .select('id')
          .single();

        if (newCustomer) {
          customerId = newCustomer.id;
        }
      }
    }

    // 2. Tạo đơn hàng (gắn auth_user_id để đảm bảo RLS & tách biệt dữ liệu theo tài khoản)
    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .insert({
        customer_id: customerId,
        auth_user_id: session?.id || null,
        customer_email: session?.email || null,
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

    // Ghi audit log
    if (order?.id) {
      await supabaseAdmin.from('order_logs').insert({
        order_id: order.id,
        action: 'create',
        new_status: 'new',
        note: `Đơn đặt từ web bởi khách ${parsed.customer_name}`,
        performed_by: 'customer',
      });
    }

    // Gửi thông báo Telegram tức thời cho chủ shop
    const itemsSummary = parsed.items
      .map(
        (it) =>
          `• ${it.qty}x ${it.name}${it.is_custom ? ' <i>[Order riêng]</i>' : ''}${
            it.link ? `\n   🔗 Link: ${it.link}` : ''
          }${it.note ? `\n   📝 Note: ${it.note}` : ''}`
      )
      .join('\n');

    notifyTelegram(
      `🛍️ <b>ĐƠN ĐẶT HÀNG MỚI</b>: <code>${order?.code || 'MỚI'}</code>\n` +
      `👤 <b>Khách hàng:</b> ${parsed.customer_name} (${parsed.customer_phone})\n` +
      `📍 <b>Địa chỉ:</b> ${parsed.address || 'Chưa cung cấp'}\n` +
      `📦 <b>Sản phẩm:</b>\n${itemsSummary}\n` +
      `💰 <b>Tổng tiền:</b> <b>${formatVND(total)}</b>`
    ).catch(() => {});

    revalidatePath('/tai-khoan');
    revalidatePath('/admin/don-hang');
    return { ok: true, order };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Lỗi xử lý đơn hàng';
    return { ok: false, error: errorMsg };
  }
}

export async function submitContact(formData: unknown) {
  try {
    const parsed = contactSchema.parse(formData);

    if (!isSupabaseConfigured()) {
      return { ok: true };
    }

    const { error } = await supabaseAdmin
      .from('contact_messages')
      .insert(parsed);

    if (error) return { ok: false, error: error.message };

    notifyTelegram(
      `📬 <b>Tin nhắn liên hệ mới</b>\n` +
      `👤 <b>Người gửi:</b> ${parsed.name} (${parsed.phone || 'Không SĐT'})\n` +
      `✉️ <b>Email:</b> ${parsed.email || '—'}\n` +
      `📝 <b>Nội dung:</b> ${parsed.content}`
    ).catch(() => {});

    return { ok: true };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Lỗi gửi tin nhắn';
    return { ok: false, error: errorMsg };
  }
}

export async function lookupOrderAction(code: string, phone: string) {
  try {
    const trimmedCode = code.trim().toUpperCase();
    const trimmedPhone = phone.trim();

    if (!trimmedCode || !trimmedPhone) {
      return { ok: false, error: 'Vui lòng nhập cả mã đơn và số điện thoại.' };
    }

    if (!isSupabaseConfigured()) {
      const allOrders = [...readLocalUserOrders(), ...SEED_DEMO_ORDERS];
      const matched = allOrders.find(
        (o) =>
          o.code.toUpperCase() === trimmedCode &&
          o.customer_phone === trimmedPhone
      );
      if (!matched) {
        return { ok: false, error: 'Không tìm thấy đơn hàng phù hợp với thông tin đã nhập.' };
      }
      return { ok: true, order: matched };
    }

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('id, code, customer_name, customer_phone, items, subtotal, shipping_fee, total, deposit, status, created_at, tracking_code, carrier')
      .eq('code', trimmedCode)
      .eq('customer_phone', trimmedPhone)
      .maybeSingle();

    if (error || !order) {
      return { ok: false, error: 'Không tìm thấy đơn hàng phù hợp với thông tin đã nhập.' };
    }

    return { ok: true, order };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Lỗi tra cứu';
    return { ok: false, error: errorMsg };
  }
}
