'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { Message } from '@/types';

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const guestTokenRef = useRef<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Khởi tạo hoặc lấy guest token từ localStorage
    let token = localStorage.getItem('chat_guest_token');
    if (!token) {
      token = crypto.randomUUID();
      localStorage.setItem('chat_guest_token', token);
    }
    guestTokenRef.current = token;

    // Tải lịch sử chat
    fetchHistory(token);
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const fetchHistory = async (token: string) => {
    try {
      const res = await fetch(`/api/chat/history?token=${token}`);
      if (res.ok) {
        const data = await res.json();
        if (data.messages) {
          setMessages(data.messages);
        }
      }
    } catch {
      // Offline fallback
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const content = input.trim();
    setInput('');

    // Optimistic message
    const tempMsg: Message = {
      id: crypto.randomUUID(),
      room_id: 'temp',
      sender_type: 'guest',
      content,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      setIsLoading(true);
      const res = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_token: guestTokenRef.current,
          content,
          sender_type: 'guest',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Cập nhật lại tin nhắn chính xác từ DB
        if (data.message) {
          setMessages((prev) =>
            prev.map((m) => (m.id === tempMsg.id ? data.message : m))
          );
        }
      }
    } catch {
      // Error handling
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Nút mở Chatbox tối giản phong cách Nhật (Kanji "話" - Thoại) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 bg-ink text-paper flex flex-col items-center justify-center font-serif-jp shadow-lg hover:bg-vermilion transition-all duration-300"
          title="Tư vấn đặt hàng trực tiếp"
        >
          <span className="text-xl leading-none">話</span>
          <span className="text-[9px] uppercase tracking-widest mt-1 font-sans">Chat</span>
        </button>
      )}

      {/* Cửa sổ Chat */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[520px] bg-paper border border-stone-300 shadow-2xl flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-paper-warm">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-success" />
              <div>
                <p className="label-caps text-ink">TƯ VẤN HÀNG NHẬT</p>
                <p className="text-[11px] text-ink-mute font-light">Phản hồi nhanh trong 15-30 phút</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink px-2 py-1"
            >
              Đóng
            </button>
          </div>

          {/* Khung tin nhắn */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-paper">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <span className="font-serif-jp text-3xl text-stone-300 mb-2">一期一会</span>
                <p className="text-sm text-ink-soft">
                  Xin chào bạn! Bạn đang cần tìm sản phẩm nội địa Nhật nào hoặc có câu hỏi về đợt gom hàng sắp tới?
                </p>
                <p className="text-xs text-ink-mute mt-2">
                  Lịch sử trò chuyện sẽ được lưu lại trên máy này của bạn.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isGuest = m.sender_type === 'guest';
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isGuest ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-2.5 text-sm ${
                        isGuest
                          ? 'bg-ink text-paper'
                          : 'bg-paper-warm text-ink border border-stone-200'
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    </div>
                    <span className="text-[10px] text-ink-mute mt-1 px-1">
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

          {/* Khung nhập liệu */}
          <form onSubmit={handleSend} className="p-3 border-t border-stone-200 bg-paper-warm flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi hoặc tên sản phẩm..."
              className="flex-1 bg-paper border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-2 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
            >
              Gửi
            </button>
          </form>
        </div>
      )}
    </>
  );
}
