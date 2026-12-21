import React from 'react';
import { getFaqs } from '@/lib/queries/content';
import { FaqListEditor } from '@/components/admin/cms/FaqListEditor';

export const revalidate = 0;

export const metadata = {
  title: 'Quản lý FAQ | MISE ADMIN',
};

export default async function AdminFaqCmsPage() {
  const faqs = await getFaqs(undefined, true); // all categories, including inactive

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Quản Lý Câu Hỏi Thường Gặp (FAQ)</h1>
        <p className="text-xs text-ink-mute mt-1">
          Giải đáp các thắc mắc phổ biến về nguồn gốc hàng, quy trình bay air và thanh toán
        </p>
      </div>

      <FaqListEditor initialFaqs={faqs} />
    </div>
  );
}
