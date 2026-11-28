'use client';

import React, { useState, useEffect } from 'react';
import type { ChatRoom, Message } from '@/types';

export default function AdminChatInboxPage() {
  const [rooms, setRooms] = useState<ChatRoom[]>([
    {
      id: 'room-1',
      guest_token: 'token-guest-1',
      guest_name: 'Khách Nguyễn Thị Lan',
      last_message_at: new Date().toISOString(),
      unread_for_admin: 2,
      unread_for_guest: 0,
      is_archived: false,
      created_at: new Date().toISOString(),
    },
    {
      id: 'room-2',
      guest_token: 'token-guest-2',
      guest_name: 'Khách Hoàng Quân (Zalo)',
      last_message_at: new Date(Date.now() - 3600000).toISOString(),
      unread_for_admin: 0,
      unread_for_guest: 0,
      is_archived: false,
      created_at: new Date().toISOString(),
    },
  ]);

  const [activeRoomId, setActiveRoomId] = useState<string>('room-1');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      room_id: 'room-1',
      sender_type: 'guest',
      content: 'Chào shop, đợt Tokyo này có nhận mua kem chống nắng Anessa loại 90g không?',
      is_read: true,
      created_at: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'm2',
      room_id: 'room-1',
      sender_type: 'guest',
      content: 'Mình muốn đặt 2 tuýp về TP.HCM thì phí ship thế nào ạ?',
      is_read: false,
      created_at: new Date(Date.now() - 900000).toISOString(),
    },
  ]);

  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const activeRoom = rooms.find((r) => r.id === activeRoomId);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || isSending) return;

    const content = replyText.trim();
    setReplyText('');

    const newMsg: Message = {
      id: crypto.randomUUID(),
      room_id: activeRoomId,
      sender_type: 'admin',
      sender_name: 'Admin Shop',
      content,
      is_read: true,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);

    try {
      setIsSending(true);
      await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: activeRoomId,
          content,
          sender_type: 'admin',
          sender_name: 'Admin Shop',
        }),
      });
    } catch {
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="label-caps text-ink-mute">REALTIME MESSAGING</span>
        <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
          Hộp Thư Tư Vấn Trực Tuyến
        </h1>
      </div>

      {/* Giao diện 2 cột chat */}
      <div className="bg-paper border border-stone-200 h-[640px] flex overflow-hidden">
        {/* Cột trái: Danh sách phòng chat */}
        <div className="w-80 border-r border-stone-200 flex flex-col bg-paper-warm/30">
          <div className="p-4 border-b border-stone-200 text-xs uppercase tracking-wider font-medium text-ink">
            Cuộc hội thoại ({rooms.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
            {rooms.map((room) => {
              const isSelected = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  onClick={() => {
                    setActiveRoomId(room.id);
                    setRooms((prev) =>
                      prev.map((r) =>
                        r.id === room.id ? { ...r, unread_for_admin: 0 } : r
                      )
                    );
                  }}
                  className={`w-full text-left p-4 transition-colors flex items-start justify-between ${
                    isSelected ? 'bg-paper border-l-2 border-vermilion' : 'hover:bg-paper-warm'
                  }`}
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="text-sm font-medium text-ink truncate">
                      {room.guest_name || 'Khách vãng lai'}
                    </p>
                    <p className="text-[11px] text-ink-mute truncate mt-0.5">
                      Token: {room.guest_token.substring(0, 12)}...
                    </p>
                  </div>
                  {room.unread_for_admin > 0 && (
                    <span className="px-2 py-0.5 bg-vermilion text-paper text-[10px] font-bold">
                      {room.unread_for_admin}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cột phải: Khung hội thoại */}
        <div className="flex-1 flex flex-col bg-paper">
          {/* Header phòng chat */}
          <div className="p-4 border-b border-stone-200 bg-paper-warm/40 flex items-center justify-between">
            <div>
              <p className="font-serif-jp text-base font-medium text-ink">
                {activeRoom?.guest_name || 'Khách hàng'}
              </p>
              <p className="text-[11px] text-ink-mute">
                Đang trực tuyến qua web storefront
              </p>
            </div>
            <button
              onClick={() => alert('Đã đánh dấu hoàn tất.')}
              className="text-xs uppercase tracking-wider text-ink-mute hover:text-ink"
            >
              Lưu trữ
            </button>
          </div>

          {/* Danh sách tin nhắn */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m) => {
              const isAdmin = m.sender_type === 'admin';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[70%] px-4 py-3 text-sm ${
                      isAdmin
                        ? 'bg-ink text-paper'
                        : 'bg-paper-warm text-ink border border-stone-200'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  </div>
                  <span className="text-[10px] text-ink-mute mt-1">
                    {isAdmin ? 'Admin • ' : 'Khách • '}
                    {new Date(m.created_at).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Form trả lời */}
          <form onSubmit={handleSendReply} className="p-4 border-t border-stone-200 bg-paper-warm/40 flex gap-3">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Nhập câu trả lời cho khách hàng..."
              className="flex-1 bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
            <button
              type="submit"
              disabled={isSending || !replyText.trim()}
              className="px-6 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
            >
              Gửi
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
