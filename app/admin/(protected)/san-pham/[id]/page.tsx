import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductById } from '@/lib/queries';
import { EditProductForm } from './EditProductForm';

export const revalidate = 0;

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="label-caps text-ink-mute">PRODUCT EDITOR</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Chỉnh Sửa Sản Phẩm
          </h1>
        </div>
        <Link
          href="/admin/san-pham"
          className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ← Quay lại danh sách
        </Link>
      </div>

      <EditProductForm product={product} />
    </div>
  );
}
