import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { z } from 'zod';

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

    let targetRoomId = room_id;

    // Nếu là khách và chưa có room_id thì tìm hoặc tạo mới theo guest_token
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

        if (roomErr) {
          // Fallback mock nếu DB chưa sẵn sàng
          targetRoomId = crypto.randomUUID();
        } else {
          targetRoomId = newRoom.id;
        }
      }
    }

    if (!targetRoomId) {
      targetRoomId = crypto.randomUUID();
    }

    // Insert tin nhắn vào bảng messages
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

    if (msgErr) {
      // Mock trả về tin nhắn
      return NextResponse.json({
        room_id: targetRoomId,
        message: {
          id: crypto.randomUUID(),
          room_id: targetRoomId,
          sender_type,
          content,
          is_read: false,
          created_at: new Date().toISOString(),
        },
      });
    }

    return NextResponse.json({ room_id: targetRoomId, message });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Lỗi server' }, { status: 500 });
  }
}
