import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    const roomId = searchParams.get('room_id');

    if (!token && !roomId) {
      return NextResponse.json({ error: 'Thiếu định danh token hoặc room_id' }, { status: 400 });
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
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
