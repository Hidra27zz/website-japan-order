import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/auth/session';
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

    if (sender_type === 'guest') {
      const limiterKey = guest_token || 'anon_guest';
      const { allowed } = checkRateLimit(limiterKey, 15, 60 * 1000);
      if (!allowed) {
        return NextResponse.json(
          { error: 'Bạn đang gửi tin nhắn quá nhanh. Vui lòng thử lại sau giây lát.' },
          { status: 429 }
        );
      }
    }

    const fallbackRoomId = room_id || guest_token || crypto.randomUUID();
    const fallbackMessage = {
      id: crypto.randomUUID(),
      room_id: fallbackRoomId,
      sender_type,
      sender_name,
      content,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ room_id: fallbackRoomId, message: fallbackMessage });
    }

    let targetRoomId = room_id;

    if (!targetRoomId && guest_token) {
      const { data: existingRoom } = await supabaseAdmin
        .from('chat_rooms')
        .select('id')
        .eq('guest_token', guest_token)
        .maybeSingle();

      if (existingRoom) {
        targetRoomId = existingRoom.id;
      } else {
        const { data: newRoom, error: roomErr } = await supabaseAdmin
          .from('chat_rooms')
          .insert({
            guest_token,
            guest_name: sender_name || 'Khách vãng lai',
          })
          .select('id')
          .single();

        targetRoomId = roomErr || !newRoom ? crypto.randomUUID() : newRoom.id;
      }
    }

    if (!targetRoomId) {
      targetRoomId = crypto.randomUUID();
    }

    const { data: message, error: msgErr } = await supabaseAdmin
      .from('messages')
      .insert({
        room_id: targetRoomId,
        sender_type,
        sender_name,
        content,
      })
      .select()
      .single();

    if (sender_type === 'guest') {
      const guestLabel = sender_name || (guest_token ? `Khách (#${guest_token.slice(0, 6)})` : 'Khách web');
      notifyTelegram(
        `💬 <b>Tin nhắn chat mới</b>\n` +
        `👤 <b>Người gửi:</b> ${guestLabel}\n` +
        `💬 <b>Nội dung:</b> ${content}`
      ).catch(() => {});
    }

    if (msgErr || !message) {
      return NextResponse.json({
        room_id: targetRoomId,
        message: { ...fallbackMessage, room_id: targetRoomId },
      });
    }

    return NextResponse.json({ room_id: targetRoomId, message });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Lỗi server';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
