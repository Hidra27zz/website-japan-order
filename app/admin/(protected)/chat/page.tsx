'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '@/components/ui/ToastProvider';
import type { ChatRoom, Message } from '@/types';

export default function AdminChatInboxPage() {
  const { showToast } = useToast();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await fetch('/api/chat/rooms', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const list: ChatRoom[] = Array.isArray(data.rooms) ? data.rooms : [];
        setRooms(list);
        setActiveRoomId((prev) => {
          if (prev && list.some((r) => r.id === prev)) return prev;
          return list[0]?.id || null;
        });
      }
    } catch {
      // Ignore polling error
    } finally {
      setIsLoadingRooms(false);
    }
  }, []);

  const fetchMessages = useCallback(async (roomId: string | null) => {
    if (!roomId) {
      setMessages([]);
      return;
    }
    try {
      const res = await fetch(`/api/chat/history?room_id=${encodeURIComponent(roomId)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      }
    } catch {
      // Ignore polling error
    }
  }, []);

  // Load & poll danh sách hội thoại mỗi 4 giây
  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 4000);
    return () => clearInterval(interval);
  }, [fetchRooms]);

  // Load & poll tin nhắn trong phòng đang chọn mỗi 3 giây
  useEffect(() => {
    if (!activeRoomId) {
      setMessages([]);
      return;
    }
    fetchMessages(activeRoomId);
    const interval = setInterval(() => fetchMessages(activeRoomId), 3000);
    return () => clearInterval(interval);
  }, [activeRoomId, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeRoomId]);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || null;

  const handleSelectRoom = async (roomId: string) => {
    setActiveRoomId(roomId);
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, unread_for_admin: 0 } : r))
    );
    await fetch('/api/chat/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_id: roomId, action: 'mark_read' }),
    }).catch(() => {});
  };

  const handleArchiveRoom = async () => {
    if (!activeRoomId) return;
    await fetch('/api/chat/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_id: activeRoomId, action: 'archive' }),
    }).catch(() => {});
    setRooms((prev) => {
      const next = prev.filter((r) => r.id !== activeRoomId);
      setActiveRoomId(next[0]?.id || null);
      return next;
    });
    showToast('Đã lưu trữ cuộc hội thoại.', 'success');
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeRoomId || isSending) return;

    const content = replyText.trim();
    setReplyText('');

    const tempId = crypto.randomUUID();
    const newMsg: Message = {
      id: tempId,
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
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: activeRoomId,
          content,
          sender_type: 'admin',
          sender_name: 'Admin Shop',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          setMessages((prev) => prev.map((m) => (m.id === tempId ? data.message : m)));
        }
      }
    } catch {
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">TIN NHẮN KHÁCH HÀNG</span>
          <h1 className="font-serif-jp text-2xl sm:text-3xl font-medium text-ink mt-1">
            Hộp Thư Tư Vấn Trực Tuyến
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchRooms();
            if (activeRoomId) fetchMessages(activeRoomId);
          }}
          className="px-4 py-2 border border-stone-300 text-xs uppercase tracking-widest text-ink hover:border-ink transition-colors"
        >
          Làm mới
        </button>
      </div>

      {/* Giao diện 2 cột chat */}
      <div className="bg-paper border border-stone-200 min-h-[560px] lg:h-[640px] flex flex-col lg:flex-row overflow-hidden">
        {/* Cột trái: Danh sách phòng chat */}
        <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-stone-200 flex flex-col bg-paper-warm/30 max-h-60 lg:max-h-none">
          <div className="p-4 border-b border-stone-200 text-xs uppercase tracking-wider font-medium text-ink">
            Cuộc hội thoại ({rooms.length})
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
            {isLoadingRooms ? (
              <div className="p-6 text-xs text-ink-mute">Đang tải danh sách...</div>
            ) : rooms.length === 0 ? (
              <div className="p-6 text-xs text-ink-mute leading-relaxed">
                Chưa có tin nhắn nào từ khách hàng. Khi khách nhắn qua khung chat trên website, cuộc hội thoại sẽ tự động xuất hiện tại đây.
              </div>
            ) : (
              rooms.map((room) => {
                const isSelected = room.id === activeRoomId;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleSelectRoom(room.id)}
                    className={`w-full text-left p-4 transition-colors flex items-start justify-between ${
                      isSelected ? 'bg-paper border-l-2 border-vermilion' : 'hover:bg-paper-warm'
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-sm font-medium text-ink truncate">
                        {room.guest_name || 'Khách vãng lai'}
                      </p>
                      <p className="text-[11px] text-ink-mute truncate mt-0.5 tabular-nums">
                        {new Date(room.last_message_at).toLocaleString('vi-VN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          day: '2-digit',
                          month: '2-digit',
                        })}
                      </p>
                    </div>
                    {room.unread_for_admin > 0 && (
                      <span className="px-2 py-0.5 bg-vermilion text-paper text-[10px] font-bold">
                        {room.unread_for_admin}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Cột phải: Khung hội thoại */}
        <div className="flex-1 flex flex-col bg-paper min-h-[400px]">
          {activeRoom ? (
            <>
              {/* Header phòng chat */}
              <div className="p-4 border-b border-stone-200 bg-paper-warm/40 flex items-center justify-between">
                <div>
                  <p className="font-serif-jp text-base font-medium text-ink">
                    {activeRoom.guest_name || 'Khách hàng'}
                  </p>
                  <p className="text-[11px] text-ink-mute">
                    Mã phiên: {activeRoom.guest_token.slice(0, 12)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleArchiveRoom}
                  className="text-xs uppercase tracking-wider text-ink-mute hover:text-ink"
                >
                  Lưu trữ
                </button>
              </div>

              {/* Danh sách tin nhắn */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                {messages.length === 0 ? (
                  <p className="text-xs text-ink-mute">Chưa có tin nhắn trong cuộc hội thoại này.</p>
                ) : (
                  messages.map((m) => {
                    const isAdmin = m.sender_type === 'admin';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[80%] sm:max-w-[70%] px-4 py-3 text-sm ${
                            isAdmin
                              ? 'bg-ink text-paper'
                              : 'bg-paper-warm text-ink border border-stone-200'
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                        </div>
                        <span className="text-[10px] text-ink-mute mt-1">
                          {isAdmin ? 'Admin · ' : `${activeRoom.guest_name || 'Khách'} · `}
                          {new Date(m.created_at).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Form trả lời */}
              <form onSubmit={handleSendReply} className="p-4 border-t border-stone-200 bg-paper-warm/40 flex gap-3">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập câu trả lời cho khách hàng..."
                  className="flex-1 min-w-0 bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
                />
                <button
                  type="submit"
                  disabled={isSending || !replyText.trim()}
                  className="px-6 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors shrink-0"
                >
                  Gửi
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <p className="text-xs text-ink-mute uppercase tracking-widest">
                Chọn một cuộc hội thoại ở bên trái để xem và trả lời
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
