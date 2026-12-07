'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Message } from '@/types';

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const guestTokenRef = useRef<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchHistory = useCallback(async (token: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/chat/history?token=${encodeURIComponent(token)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      }
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    let token = localStorage.getItem('chat_guest_token');
    if (!token) {
      token = crypto.randomUUID();
      localStorage.setItem('chat_guest_token', token);
    }
    guestTokenRef.current = token;
    fetchHistory(token);
  }, [fetchHistory]);

  // Poll tin nhắn mới từ Admin mỗi 4 giây khi hộp chat đang mở
  useEffect(() => {
    if (!isOpen || !guestTokenRef.current) return;
    fetchHistory(guestTokenRef.current);
    const interval = setInterval(() => {
      fetchHistory(guestTokenRef.current);
    }, 4000);
    return () => clearInterval(interval);
  }, [isOpen, fetchHistory]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const content = input.trim();
    setInput('');
    setErrorMsg('');

    const tempId = crypto.randomUUID();
    const tempMsg: Message = {
      id: tempId,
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
        if (data.message) {
          setMessages((prev) =>
            prev.map((m) => (m.id === tempId ? data.message : m))
          );
        }
      } else {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err.error || 'Không gửi được tin nhắn, vui lòng thử lại.');
      }
    } catch {
      setErrorMsg('Kết nối không ổn định, vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Nút mở Chatbox hỗ trợ */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 h-12 px-4 sm:h-14 sm:w-14 sm:px-0 bg-ink text-paper flex flex-col items-center justify-center border border-stone-700 hover:bg-vermilion transition-colors duration-200"
          title="Tư vấn đặt hàng trực tiếp"
          aria-label="Mở hộp thoại tư vấn"
        >
          <span className="text-[10px] uppercase tracking-[0.18em] font-semibold">Tư vấn</span>
        </button>
      )}

      {/* Cửa sổ Chat */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[360px] h-[min(500px,75dvh)] bg-paper border border-stone-300 shadow-lg flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-stone-200 bg-paper-warm">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-vermilion" />
              <div>
                <p className="label-caps text-ink">TƯ VẤN HÀNG NHẬT 1:1</p>
                <p className="text-[11px] text-ink-mute font-light">Phản hồi nhanh trong 15–30 phút</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink px-2 py-1"
            >
              Đóng
            </button>
          </div>

          {/* Khung tin nhắn */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 bg-paper">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <span className="text-2xl text-stone-400 mb-2 font-bold tracking-widest">MISE</span>
                <p className="text-sm text-ink-soft">
                  Xin chào bạn! Bạn đang cần tìm sản phẩm nội địa Nhật nào hoặc có câu hỏi về đợt gom hàng sắp tới?
                </p>
                <p className="text-xs text-ink-mute mt-2">
                  Bạn có thể nhắn tin trực tiếp tại đây mà không cần đăng nhập.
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
                      {isGuest ? 'Bạn · ' : 'Shop · '}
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

          {errorMsg && (
            <div className="px-4 py-2 bg-vermilion-bg/50 border-t border-vermilion/30 text-[11px] text-vermilion">
              {errorMsg}
            </div>
          )}

          {/* Khung nhập liệu */}
          <form onSubmit={handleSend} className="p-3 border-t border-stone-200 bg-paper-warm flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi hoặc tên sản phẩm..."
              className="flex-1 min-w-0 bg-paper border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-2 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors shrink-0"
            >
              Gửi
            </button>
          </form>
        </div>
      )}
    </>
  );
}
