'use client';

import React, { useState, useTransition } from 'react';
import { upsertFaqAction, deleteFaqAction } from '@/lib/actions/content';
import type { Faq } from '@/types/cms';

const CATEGORIES = [
  { value: 'chung', label: 'Chung & Nguồn gốc' },
  { value: 'dat-hang', label: 'Đặt hàng & Mua ngoài' },
  { value: 'thanh-toan', label: 'Thanh toán & Đặt cọc' },
  { value: 'van-chuyen', label: 'Vận chuyển bay air' },
];

export function FaqListEditor({ initialFaqs }: { initialFaqs: Faq[] }) {
  const [faqs, setFaqs] = useState<Faq[]>(initialFaqs);
  const [editingFaq, setEditingFaq] = useState<Faq | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredFaqs =
    selectedCategory === 'all'
      ? faqs
      : faqs.filter((f) => f.category === selectedCategory);

  const handleCreate = () => {
    setEditingFaq({
      id: '',
      category: 'chung',
      question: '',
      answer: '',
      display_order: faqs.length + 1,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    setIsCreating(true);
    setMessage(null);
  };

  const handleEdit = (faq: Faq) => {
    setEditingFaq(faq);
    setIsCreating(false);
    setMessage(null);
  };

  const handleDelete = (id: string, q: string) => {
    if (!confirm(`Xoá câu hỏi: "${q}"?`)) return;
    startTransition(async () => {
      const res = await deleteFaqAction(id);
      if (res.ok) {
        setFaqs(faqs.filter((f) => f.id !== id));
        if (editingFaq?.id === id) setEditingFaq(null);
        setMessage({ type: 'success', text: 'Đã xoá câu hỏi thành công.' });
      } else {
        setMessage({ type: 'error', text: res.error || 'Lỗi khi xoá.' });
      }
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await upsertFaqAction(formData);
      if (res.ok) {
        setMessage({ type: 'success', text: 'Đã lưu câu hỏi thành công!' });
        const category = formData.get('category') as string;
        const question = formData.get('question') as string;
        const answer = formData.get('answer') as string;
        const is_active = formData.get('is_active') === 'true';

        if (isCreating) {
          const newFaq: Faq = {
            id: `faq-${Date.now()}`,
            category,
            question,
            answer,
            display_order: parseInt(formData.get('display_order') as string, 10) || 0,
            is_active,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setFaqs([...faqs, newFaq]);
        } else if (editingFaq) {
          setFaqs(
            faqs.map((f) =>
              f.id === editingFaq.id
                ? { ...f, category, question, answer, is_active }
                : f
            )
          );
        }
        setEditingFaq(null);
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

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xs transition-colors ${
              selectedCategory === 'all'
                ? 'bg-vermilion text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            Tất cả ({faqs.length})
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setSelectedCategory(c.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xs transition-colors ${
                selectedCategory === c.value
                  ? 'bg-vermilion text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {c.label} ({faqs.filter((f) => f.category === c.value).length})
            </button>
          ))}
        </div>

        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90"
        >
          + Thêm Câu Hỏi Mới
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FAQ list */}
        <div className="lg:col-span-1 space-y-3">
          {filteredFaqs.map((f) => {
            const isSelected = editingFaq?.id === f.id;
            return (
              <div
                key={f.id}
                onClick={() => handleEdit(f)}
                className={`p-4 border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-vermilion bg-paper-warm shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] px-2 py-0.5 uppercase tracking-wider bg-stone-100 text-stone-600 rounded">
                    {f.category}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded ${
                      f.is_active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {f.is_active ? 'Hiển thị' : 'Ẩn'}
                  </span>
                </div>
                <h4 className="font-semibold text-sm text-ink line-clamp-2 mb-2">
                  {f.question}
                </h4>
                <div className="flex justify-between items-center text-xs text-ink-mute">
                  <span className="line-clamp-1">{f.answer}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(f.id, f.question);
                    }}
                    className="text-rose-600 hover:text-rose-800 uppercase font-medium ml-2 shrink-0"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ form */}
        <div className="lg:col-span-2">
          {editingFaq ? (
            <form
              onSubmit={handleSubmit}
              className="bg-white p-6 border border-stone-200 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                <h3 className="font-semibold text-sm text-ink uppercase tracking-wider">
                  {isCreating ? 'Tạo Câu Hỏi Mới' : 'Sửa Câu Hỏi'}
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingFaq(null)}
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

              {editingFaq.id && (
                <input type="hidden" name="id" value={editingFaq.id} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Danh mục
                  </label>
                  <select
                    name="category"
                    defaultValue={editingFaq.category}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                    Trạng thái
                  </label>
                  <select
                    name="is_active"
                    defaultValue={editingFaq.is_active ? 'true' : 'false'}
                    className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden bg-white"
                  >
                    <option value="true">Hiển thị</option>
                    <option value="false">Ẩn</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                  Câu hỏi
                </label>
                <input
                  type="text"
                  name="question"
                  defaultValue={editingFaq.question}
                  required
                  placeholder="Ví dụ: Hàng có đầy đủ hoá đơn mua tại Nhật không?"
                  className="w-full px-3 py-2 border border-stone-300 text-sm font-semibold focus:border-vermilion outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                  Câu trả lời
                </label>
                <textarea
                  name="answer"
                  rows={6}
                  defaultValue={editingFaq.answer}
                  required
                  placeholder="Câu trả lời chi tiết và rõ ràng..."
                  className="w-full text-sm px-3 py-2 border border-stone-300 focus:border-vermilion outline-hidden"
                />
              </div>
            </form>
          ) : (
            <div className="bg-paper-warm/30 p-12 border border-dashed border-stone-300 text-center text-ink-mute text-sm">
              Chọn câu hỏi bên trái để sửa hoặc bấm{' '}
              <strong className="text-ink font-semibold">+ Thêm Câu Hỏi Mới</strong>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
