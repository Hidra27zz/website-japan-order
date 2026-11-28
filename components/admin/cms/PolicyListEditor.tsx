'use client';

import React, { useState, useTransition } from 'react';
import { upsertPolicyAction, deletePolicyAction } from '@/lib/actions/content';
import type { Policy } from '@/types/cms';

export function PolicyListEditor({ initialPolicies }: { initialPolicies: Policy[] }) {
  const [policies, setPolicies] = useState<Policy[]>(initialPolicies);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCreateNew = () => {
    setEditingPolicy({
      id: '',
      slug: '',
      title: '',
      content_markdown: '### Tiêu đề mục\nNội dung chính sách...',
      is_active: true,
      display_order: policies.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    setIsCreating(true);
    setMessage(null);
  };

  const handleEdit = (policy: Policy) => {
    setEditingPolicy(policy);
    setIsCreating(false);
    setMessage(null);
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xoá chính sách "${title}"?`)) return;
    startTransition(async () => {
      const res = await deletePolicyAction(id);
      if (res.ok) {
        setPolicies(policies.filter((p) => p.id !== id));
        if (editingPolicy?.id === id) setEditingPolicy(null);
        setMessage({ type: 'success', text: `Đã xoá chính sách "${title}".` });
      } else {
        setMessage({ type: 'error', text: res.error || 'Có lỗi khi xoá.' });
      }
    });
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPolicy) return;

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await upsertPolicyAction(formData);
      if (res.ok) {
        setMessage({ type: 'success', text: 'Đã lưu chính sách thành công!' });
        // Refresh local list
        const updatedSlug = (formData.get('slug') as string).trim().toLowerCase();
        const updatedTitle = (formData.get('title') as string).trim();
        const updatedMarkdown = (formData.get('content_markdown') as string).trim();
        const updatedIsActive = formData.get('is_active') === 'true';

        if (isCreating) {
          const newP: Policy = {
            id: `pol-${updatedSlug}-${Date.now()}`,
            slug: updatedSlug,
            title: updatedTitle,
            content_markdown: updatedMarkdown,
            is_active: updatedIsActive,
            display_order: parseInt(formData.get('display_order') as string, 10) || 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setPolicies([...policies, newP]);
        } else {
          setPolicies(
            policies.map((p) =>
              p.id === editingPolicy.id
                ? {
                    ...p,
                    slug: updatedSlug,
                    title: updatedTitle,
                    content_markdown: updatedMarkdown,
                    is_active: updatedIsActive,
                  }
                : p
            )
          );
        }
        setEditingPolicy(null);
        setIsCreating(false);
      } else {
        setMessage({ type: 'error', text: res.error || 'Có lỗi khi lưu.' });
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
          Danh Sách Chính Sách ({policies.length})
        </h2>
        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90"
        >
          + Thêm Chính Sách Mới
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Policy List Column */}
        <div className="lg:col-span-1 space-y-3">
          {policies.map((p) => {
            const isSelected = editingPolicy?.id === p.id;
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
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm text-ink">{p.title}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded ${
                      p.is_active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {p.is_active ? 'Hiển thị' : 'Ẩn'}
                  </span>
                </div>
                <div className="text-xs text-ink-mute flex items-center justify-between">
                  <span>/chinh-sach/{p.slug}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(p.id, p.title);
                    }}
                    className="text-rose-600 hover:text-rose-800 text-xs uppercase font-medium ml-2"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Editor Form Column */}
        <div className="lg:col-span-2">
          {editingPolicy ? (
            <form
              onSubmit={handleFormSubmit}
              className="bg-white p-6 border border-stone-200 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <h3 className="font-semibold text-sm text-ink uppercase tracking-wider">
                  {isCreating ? 'Tạo Chính Sách Mới' : `Sửa: ${editingPolicy.title}`}
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPolicy(null)}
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

              {editingPolicy.id && (
                <input type="hidden" name="id" value={editingPolicy.id} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Tiêu đề chính sách
                  </label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={editingPolicy.title}
                    required
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Slug đường dẫn (VD: doi-tra)
                  </label>
                  <input
                    type="text"
                    name="slug"
                    defaultValue={editingPolicy.slug}
                    required
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Thứ tự hiển thị
                  </label>
                  <input
                    type="number"
                    name="display_order"
                    defaultValue={editingPolicy.display_order}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Trạng thái
                  </label>
                  <select
                    name="is_active"
                    defaultValue={editingPolicy.is_active ? 'true' : 'false'}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="true">Công khai (Hiển thị)</option>
                    <option value="false">Ẩn (Nháp)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs uppercase font-medium text-ink-mute">
                    Nội dung Markdown
                  </label>
                  <span className="text-[10px] text-ink-mute">
                    Hỗ trợ tiêu đề ###, danh sách -, chữ in đậm **...**
                  </span>
                </div>
                <textarea
                  name="content_markdown"
                  rows={14}
                  defaultValue={editingPolicy.content_markdown}
                  required
                  className="w-full font-mono text-xs px-3 py-2 border border-stone-300 focus:border-vermilion outline-hidden"
                />
              </div>
            </form>
          ) : (
            <div className="bg-paper-warm/30 p-12 border border-dashed border-stone-300 text-center text-ink-mute text-sm">
              Chọn một chính sách bên trái để chỉnh sửa, hoặc bấm{' '}
              <strong className="text-ink font-semibold">+ Thêm Chính Sách Mới</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
