import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getAdminSession, isSupabaseConfigured } from '@/lib/auth/session';
import {
  getLocalChatRooms,
  markLocalChatRoomRead,
  archiveLocalChatRoom,
} from '@/lib/chat-local';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ rooms: getLocalChatRooms() });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('chat_rooms')
      .select('*')
      .eq('is_archived', false)
      .order('last_message_at', { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ rooms: getLocalChatRooms() });
    }

    return NextResponse.json({ rooms: data || [] });
  } catch {
    return NextResponse.json({ rooms: getLocalChatRooms() });
  }
}

export async function PATCH(req: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { room_id?: string; action?: 'mark_read' | 'archive' };
    const { room_id, action } = body;

    if (!room_id || !action) {
      return NextResponse.json({ error: 'Thiếu room_id hoặc action' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      if (action === 'mark_read') markLocalChatRoomRead(room_id);
      if (action === 'archive') archiveLocalChatRoom(room_id);
      return NextResponse.json({ ok: true });
    }

    if (action === 'mark_read') {
      await supabaseAdmin
        .from('chat_rooms')
        .update({ unread_for_admin: 0 })
        .eq('id', room_id);
      await supabaseAdmin
        .from('messages')
        .update({ is_read: true })
        .eq('room_id', room_id)
        .eq('sender_type', 'guest');
    } else if (action === 'archive') {
      await supabaseAdmin
        .from('chat_rooms')
        .update({ is_archived: true })
        .eq('id', room_id);
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật phòng chat';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
