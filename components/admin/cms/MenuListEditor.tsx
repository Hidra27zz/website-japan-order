'use client';

import React, { useState, useTransition } from 'react';
import { upsertMenuItemAction, deleteMenuItemAction } from '@/lib/actions/content';
import type { MenuItem } from '@/types/cms';

export function MenuListEditor({ initialItems }: { initialItems: MenuItem[] }) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [location, setLocation] = useState<'header' | 'footer'>('header');
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredItems = items.filter((m) => m.location === location);

  const handleCreate = () => {
    setEditingItem({
      id: '',
      location,
      label: '',
      url: '/',
      target: '_self',
      display_order: filteredItems.length + 1,
      is_active: true,
      created_at: new Date().toISOString(),
    });
    setIsCreating(true);
    setMessage(null);
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsCreating(false);
    setMessage(null);
  };

  const handleDelete = (id: string, label: string) => {
    if (!confirm(`Bạn có chắc muốn xoá menu "${label}"?`)) return;
    startTransition(async () => {
      const res = await deleteMenuItemAction(id);
      if (res.ok) {
        setItems(items.filter((m) => m.id !== id));
        if (editingItem?.id === id) setEditingItem(null);
        setMessage({ type: 'success', text: `Đã xoá menu "${label}".` });
      } else {
        setMessage({ type: 'error', text: res.error || 'Lỗi khi xoá.' });
      }
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await upsertMenuItemAction(formData);
      if (res.ok) {
        setMessage({ type: 'success', text: 'Đã lưu menu thành công!' });
        const label = formData.get('label') as string;
        const url = formData.get('url') as string;
        const target = formData.get('target') as '_self' | '_blank';
        const display_order = parseInt(formData.get('display_order') as string, 10) || 0;
        const is_active = formData.get('is_active') === 'true';

        if (isCreating) {
          const newItem: MenuItem = {
            id: `menu-${Date.now()}`,
            location,
            label,
            url,
            target,
            display_order,
            is_active,
            created_at: new Date().toISOString(),
          };
          setItems([...items, newItem]);
        } else if (editingItem) {
          setItems(
            items.map((m) =>
              m.id === editingItem.id
                ? { ...m, label, url, target, display_order, is_active }
                : m
            )
          );
        }
        setEditingItem(null);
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

      {/* Tabs */}
      <div className="flex justify-between items-center border-b border-stone-200 pb-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setLocation('header');
              setEditingItem(null);
            }}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xs ${
              location === 'header'
                ? 'bg-vermilion text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            Menu Đầu Trang (Header)
          </button>
          <button
            type="button"
            onClick={() => {
              setLocation('footer');
              setEditingItem(null);
            }}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xs ${
              location === 'footer'
                ? 'bg-vermilion text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            Menu Chân Trang (Footer)
          </button>
        </div>

        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90"
        >
          + Thêm Liên Kết Menu
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu list */}
        <div className="lg:col-span-1 space-y-2">
          {filteredItems.map((item) => {
            const isSelected = editingItem?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => handleEdit(item)}
                className={`p-3 border flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? 'border-vermilion bg-paper-warm shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-ink">{item.label}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded ${
                        item.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {item.is_active ? 'Bật' : 'Tắt'}
                    </span>
                  </div>
                  <span className="text-[11px] text-ink-mute">{item.url}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item.id, item.label);
                  }}
                  className="text-rose-600 hover:text-rose-800 text-xs uppercase font-medium ml-2"
                >
                  Xoá
                </button>
              </div>
            );
          })}
        </div>

        {/* Menu Form */}
        <div className="lg:col-span-2">
          {editingItem ? (
            <form
              onSubmit={handleSubmit}
              className="bg-white p-6 border border-stone-200 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <h3 className="font-semibold text-sm text-ink uppercase tracking-wider">
                  {isCreating ? 'Thêm Menu Mới' : `Sửa Menu: ${editingItem.label}`}
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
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

              {editingItem.id && (
                <input type="hidden" name="id" value={editingItem.id} />
              )}
              <input type="hidden" name="location" value={location} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Tên hiển thị
                  </label>
                  <input
                    type="text"
                    name="label"
                    defaultValue={editingItem.label}
                    required
                    placeholder="VD: Sản phẩm"
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Đường dẫn URL
                  </label>
                  <input
                    type="text"
                    name="url"
                    defaultValue={editingItem.url}
                    required
                    placeholder="VD: /san-pham hoặc https://..."
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Mở trang (Target)
                  </label>
                  <select
                    name="target"
                    defaultValue={editingItem.target}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="_self">Cùng tab (_self)</option>
                    <option value="_blank">Tab mới (_blank)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Thứ tự hiển thị
                  </label>
                  <input
                    type="number"
                    name="display_order"
                    defaultValue={editingItem.display_order}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Trạng thái
                  </label>
                  <select
                    name="is_active"
                    defaultValue={editingItem.is_active ? 'true' : 'false'}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="true">Hiển thị</option>
                    <option value="false">Ẩn</option>
                  </select>
                </div>
              </div>
            </form>
          ) : (
            <div className="bg-paper-warm/30 p-12 border border-dashed border-stone-300 text-center text-ink-mute text-sm">
              Chọn menu bên trái để sửa hoặc bấm{' '}
              <strong className="text-ink font-semibold">+ Thêm Liên Kết Menu</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
