'use client';

import React, { useState, useTransition } from 'react';
import {
  upsertPopupAction,
  togglePopupAction,
  deletePopupAction,
} from '@/lib/actions/content';
import type { Popup } from '@/types/cms';

export function PopupListEditor({ initialPopups }: { initialPopups: Popup[] }) {
  const [popups, setPopups] = useState<Popup[]>(initialPopups);
  const [editingPopup, setEditingPopup] = useState<Popup | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCreate = () => {
    setEditingPopup({
      id: '',
      title: '',
      type: 'modal',
      content: {
        message: '',
        image_url: '',
        button_text: 'Xem chi tiết',
        button_url: '/san-pham',
        bg_color: '#ffffff',
      },
      is_active: true,
      frequency: 'once',
      start_date: null,
      end_date: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    setIsCreating(true);
    setMessage(null);
  };

  const handleEdit = (p: Popup) => {
    setEditingPopup(p);
    setIsCreating(false);
    setMessage(null);
  };

  const handleToggle = (id: string, current: boolean) => {
    startTransition(async () => {
      const res = await togglePopupAction(id, !current);
      if (res.ok) {
        setPopups(
          popups.map((p) => (p.id === id ? { ...p, is_active: !current } : p))
        );
        setMessage({ type: 'success', text: 'Đã cập nhật trạng thái hiển thị.' });
      } else {
        setMessage({ type: 'error', text: res.error || 'Lỗi cập nhật.' });
      }
    });
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Xoá thông báo "${title}"?`)) return;
    startTransition(async () => {
      const res = await deletePopupAction(id);
      if (res.ok) {
        setPopups(popups.filter((p) => p.id !== id));
        if (editingPopup?.id === id) setEditingPopup(null);
        setMessage({ type: 'success', text: `Đã xoá thông báo "${title}".` });
      } else {
        setMessage({ type: 'error', text: res.error || 'Lỗi khi xoá.' });
      }
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await upsertPopupAction(formData);
      if (res.ok) {
        setMessage({ type: 'success', text: 'Đã lưu thông báo thành công!' });
        const title = formData.get('title') as string;
        const type = formData.get('type') as 'modal' | 'top_bar' | 'bottom_bar';
        const msg = formData.get('message') as string;
        const image_url = (formData.get('image_url') as string) || '';
        const button_text = (formData.get('button_text') as string) || '';
        const button_url = (formData.get('button_url') as string) || '';
        const is_active = formData.get('is_active') === 'true';
        const frequency = formData.get('frequency') as 'once' | 'every_session' | 'always';

        if (isCreating) {
          const newP: Popup = {
            id: `pop-${Date.now()}`,
            title,
            type,
            content: { message: msg, image_url, button_text, button_url },
            is_active,
            frequency,
            start_date: null,
            end_date: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setPopups([newP, ...popups]);
        } else if (editingPopup) {
          setPopups(
            popups.map((p) =>
              p.id === editingPopup.id
                ? {
                    ...p,
                    title,
                    type,
                    content: { message: msg, image_url, button_text, button_url },
                    is_active,
                    frequency,
                  }
                : p
            )
          );
        }
        setEditingPopup(null);
        setIsCreating(false);
      } else {
        setMessage({ type: 'error', text: res.error || 'Lỗi khi lưu.' });
      }
    });
  };

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-3 text-xs rounded border ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-sm uppercase tracking-wider font-semibold text-ink-mute">
          Danh Sách Popup & Banner ({popups.length})
        </h2>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90"
        >
          + Tạo Thông Báo Mới
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Popup List */}
        <div className="lg:col-span-1 space-y-3">
          {popups.map((p) => {
            const isSelected = editingPopup?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => handleEdit(p)}
                className={`p-4 border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-vermilion bg-paper-warm shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-stone-100 text-stone-600 rounded">
                    {p.type === 'modal' ? 'Cửa sổ Modal' : p.type === 'top_bar' ? 'Thanh Top' : 'Thanh Bottom'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggle(p.id, p.is_active);
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded font-semibold transition-colors ${
                      p.is_active
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                    }`}
                  >
                    {p.is_active ? 'Đang bật' : 'Đang tắt'}
                  </button>
                </div>

                <h4 className="font-semibold text-sm text-ink mb-1">{p.title}</h4>
                <p className="text-xs text-ink-mute line-clamp-2 mb-2">
                  {p.content?.message}
                </p>

                <div className="flex justify-between items-center text-xs text-ink-mute pt-2 border-t border-stone-100">
                  <span className="text-[10px] text-ink-mute">
                    Tần suất: {p.frequency === 'once' ? '1 lần' : p.frequency === 'every_session' ? 'Mỗi phiên' : 'Liên tục'}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(p.id, p.title);
                    }}
                    className="text-rose-600 hover:text-rose-800 uppercase font-medium ml-2"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Popup Form */}
        <div className="lg:col-span-2">
          {editingPopup ? (
            <form
              onSubmit={handleSubmit}
              className="bg-white p-6 border border-stone-200 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <h3 className="font-semibold text-sm text-ink uppercase tracking-wider">
                  {isCreating ? 'Tạo Popup / Banner Mới' : `Sửa: ${editingPopup.title}`}
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPopup(null)}
                    className="px-3 py-1.5 border border-stone-300 text-xs uppercase tracking-wider font-medium text-ink-mute hover:text-ink"
                  >
                    Huỷ
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-4 py-1.5 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90 disabled:opacity-50"
                  >
                    {isPending ? 'Đang lưu...' : 'Lưu'}
                  </button>
                </div>
              </div>

              {editingPopup.id && (
                <input type="hidden" name="id" value={editingPopup.id} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Tiêu đề thông báo
                  </label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={editingPopup.title}
                    required
                    placeholder="VD: Ưu đãi đợt order mới"
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Kiểu hiển thị
                  </label>
                  <select
                    name="type"
                    defaultValue={editingPopup.type}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="modal">Cửa sổ Modal giữa màn hình</option>
                    <option value="top_bar">Thanh thông báo nổi đầu trang</option>
                    <option value="bottom_bar">Thanh nổi góc dưới màn hình</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                  Nội dung thông báo
                </label>
                <textarea
                  name="message"
                  rows={3}
                  defaultValue={editingPopup.content?.message || ''}
                  required
                  placeholder="Nhập nội dung ngắn gọn và thu hút..."
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Chữ nút bấm (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    name="button_text"
                    defaultValue={editingPopup.content?.button_text || ''}
                    placeholder="VD: Xem ngay"
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Link nút bấm
                  </label>
                  <input
                    type="text"
                    name="button_url"
                    defaultValue={editingPopup.content?.button_url || ''}
                    placeholder="VD: /san-pham"
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Tần suất xuất hiện
                  </label>
                  <select
                    name="frequency"
                    defaultValue={editingPopup.frequency}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="once">Chỉ 1 lần duy nhất cho mỗi khách</option>
                    <option value="every_session">Mỗi phiên truy cập (Session)</option>
                    <option value="always">Luôn luôn xuất hiện</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Trạng thái
                  </label>
                  <select
                    name="is_active"
                    defaultValue={editingPopup.is_active ? 'true' : 'false'}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="true">Đang kích hoạt (Bật)</option>
                    <option value="false">Tắt</option>
                  </select>
                </div>
              </div>
            </form>
          ) : (
            <div className="bg-paper-warm/30 p-12 border border-dashed border-stone-300 text-center text-ink-mute text-sm">
              Chọn một popup bên trái để sửa hoặc bấm{' '}
              <strong className="text-ink font-semibold">+ Tạo Thông Báo Mới</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
