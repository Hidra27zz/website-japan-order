'use client';

import React, { useState } from 'react';
import type { Faq } from '@/types/cms';

const CATEGORY_MAP: Record<string, string> = {
  chung: 'Nguồn gốc & Chất lượng hàng',
  'dat-hang': 'Cách thức đặt hàng & Mua ngoài danh mục',
  'thanh-toan': 'Thanh toán & Đặt cọc',
  'van-chuyen': 'Vận chuyển bay air & Giao hàng',
};

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [activeId, setActiveId] = useState<string | null>(faqs[0]?.id || null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  const filteredFaqs =
    selectedCategory === 'all'
      ? faqs
      : faqs.filter((f) => f.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2 pb-4 border-b border-stone-200">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors ${
            selectedCategory === 'all'
              ? 'bg-vermilion text-white'
              : 'bg-paper-warm text-ink-soft hover:bg-stone-200'
          }`}
        >
          Tất cả câu hỏi ({faqs.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xs transition-colors ${
              selectedCategory === cat
                ? 'bg-vermilion text-white'
                : 'bg-paper-warm text-ink-soft hover:bg-stone-200'
            }`}
          >
            {CATEGORY_MAP[cat] || cat} (
            {faqs.filter((f) => f.category === cat).length})
          </button>
        ))}
      </div>

      {/* Accordion List */}
      <div className="space-y-4">
        {filteredFaqs.map((f) => {
          const isOpen = activeId === f.id;
          return (
            <div
              key={f.id}
              className="border border-stone-200 bg-white overflow-hidden transition-all shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setActiveId(isOpen ? null : f.id)}
                className="w-full text-left p-6 flex justify-between items-center gap-4 hover:bg-paper-warm/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-vermilion font-bold text-sm">?</span>
                  <span className="font-semibold text-base text-ink">
                    {f.question}
                  </span>
                </div>
                <span className="text-ink-mute text-lg font-light shrink-0">
                  {isOpen ? '−' : '+'}
                </span>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 pt-2 border-t border-stone-100 text-ink-soft text-sm leading-relaxed whitespace-pre-line bg-paper-warm/20">
                  {f.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
