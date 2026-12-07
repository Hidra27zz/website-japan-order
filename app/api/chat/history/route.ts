import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getAdminSession, isSupabaseConfigured } from '@/lib/auth/session';
import { getLocalChatHistory } from '@/lib/chat-local';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    const roomId = searchParams.get('room_id');

    if (!token && !roomId) {
      return NextResponse.json({ error: 'Thiếu định danh token hoặc room_id' }, { status: 400 });
    }

    // Nếu query theo room_id trực tiếp thì yêu cầu phiên admin
    if (roomId && !token) {
      const admin = await getAdminSession();
      if (!admin) {
        return NextResponse.json({ error: 'Không có quyền truy cập' }, { status: 401 });
      }
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(getLocalChatHistory({ token, roomId }));
    }

    let targetRoomId = roomId;

    if (!targetRoomId && token) {
      const { data: room } = await supabaseAdmin
        .from('chat_rooms')
        .select('id')
        .eq('guest_token', token)
        .maybeSingle();

      if (room) {
        targetRoomId = room.id;
      }
    }

    if (!targetRoomId) {
      return NextResponse.json({ room_id: null, messages: [] });
    }

    const { data: messages } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('room_id', targetRoomId)
      .order('created_at', { ascending: true })
      .limit(100);

    return NextResponse.json({
      room_id: targetRoomId,
      messages: messages || [],
    });
  } catch {
    return NextResponse.json({ room_id: null, messages: [] });
  }
}
