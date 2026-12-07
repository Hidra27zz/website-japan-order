import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getAdminSession, getCustomerSession, isSupabaseConfigured } from '@/lib/auth/session';
import { appendLocalChatMessage } from '@/lib/chat-local';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { notifyTelegram } from '@/lib/telegram';

const sendSchema = z.object({
  guest_token: z.string().optional(),
  room_id: z.string().optional(),
  content: z.string().min(1).max(2000),
  sender_type: z.enum(['guest', 'admin']),
  sender_name: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = sendSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
    }

    const { guest_token, room_id, content, sender_type, sender_name } = parsed.data;

    if (sender_type === 'admin') {
      const admin = await getAdminSession();
      if (!admin) {
        return NextResponse.json({ error: 'Không có quyền gửi tin nhắn quản trị' }, { status: 401 });
      }
    }

    let resolvedSenderName = sender_name?.trim();
    if (sender_type === 'guest') {
      const limiterKey = guest_token || 'anon_guest';
      const { allowed } = checkRateLimit(limiterKey, 20, 60 * 1000);
      if (!allowed) {
        return NextResponse.json(
          { error: 'Bạn đang gửi tin nhắn quá nhanh. Vui lòng thử lại sau giây lát.' },
          { status: 429 }
        );
      }

      // Hỗ trợ cả khách chưa đăng nhập lẫn khách đã đăng nhập
      if (!resolvedSenderName) {
        const customer = await getCustomerSession();
        if (customer) {
          resolvedSenderName = customer.phone
            ? `${customer.name} (${customer.phone})`
            : customer.name;
        } else if (guest_token) {
          resolvedSenderName = `Khách (#${guest_token.slice(0, 6)})`;
        } else {
          resolvedSenderName = 'Khách vãng lai';
        }
      }
    }

    if (!isSupabaseConfigured()) {
      const result = appendLocalChatMessage({
        guest_token,
        room_id,
        sender_type,
        sender_name: resolvedSenderName,
        content,
      });
      return NextResponse.json(result);
    }

    const now = new Date().toISOString();
    let targetRoomId = room_id;

    if (!targetRoomId && guest_token) {
      const { data: existingRoom } = await supabaseAdmin
        .from('chat_rooms')
        .select('id, unread_for_admin, unread_for_guest')
        .eq('guest_token', guest_token)
        .maybeSingle();

      if (existingRoom) {
        targetRoomId = existingRoom.id;
        await supabaseAdmin
          .from('chat_rooms')
          .update({
            last_message_at: now,
            is_archived: false,
            ...(sender_type === 'guest'
              ? {
                  unread_for_admin: (existingRoom.unread_for_admin || 0) + 1,
                  ...(resolvedSenderName ? { guest_name: resolvedSenderName } : {}),
                }
              : {
                  unread_for_guest: (existingRoom.unread_for_guest || 0) + 1,
                  unread_for_admin: 0,
                }),
          })
          .eq('id', existingRoom.id);
      } else {
        const { data: newRoom } = await supabaseAdmin
          .from('chat_rooms')
          .insert({
            guest_token,
            guest_name: resolvedSenderName || 'Khách vãng lai',
            last_message_at: now,
            unread_for_admin: sender_type === 'guest' ? 1 : 0,
            unread_for_guest: sender_type === 'admin' ? 1 : 0,
          })
          .select('id')
          .single();

        targetRoomId = newRoom?.id;
      }
    } else if (targetRoomId) {
      const { data: roomRow } = await supabaseAdmin
        .from('chat_rooms')
        .select('id, unread_for_admin, unread_for_guest')
        .eq('id', targetRoomId)
        .maybeSingle();

      if (roomRow) {
        await supabaseAdmin
          .from('chat_rooms')
          .update({
            last_message_at: now,
            is_archived: false,
            ...(sender_type === 'guest'
              ? { unread_for_admin: (roomRow.unread_for_admin || 0) + 1 }
              : {
                  unread_for_guest: (roomRow.unread_for_guest || 0) + 1,
                  unread_for_admin: 0,
                }),
          })
          .eq('id', targetRoomId);
      }
    }

    if (!targetRoomId) {
      const localFallback = appendLocalChatMessage({
        guest_token,
        room_id,
        sender_type,
        sender_name: resolvedSenderName,
        content,
      });
      return NextResponse.json(localFallback);
    }

    const { data: message, error: msgErr } = await supabaseAdmin
      .from('messages')
      .insert({
        room_id: targetRoomId,
        sender_type,
        sender_name: resolvedSenderName,
        content,
      })
      .select()
      .single();

    if (sender_type === 'guest') {
      notifyTelegram(
        `<b>Tin nhắn chat mới</b>\n` +
        `<b>Người gửi:</b> ${resolvedSenderName || 'Khách web'}\n` +
        `<b>Nội dung:</b> ${content}`
      ).catch(() => {});
    }

    if (msgErr || !message) {
      const localFallback = appendLocalChatMessage({
        guest_token,
        room_id: targetRoomId,
        sender_type,
        sender_name: resolvedSenderName,
        content,
      });
      return NextResponse.json(localFallback);
    }

    return NextResponse.json({ room_id: targetRoomId, message });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Lỗi server';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
