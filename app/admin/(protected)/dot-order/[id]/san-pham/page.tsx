import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBatchById, getProducts } from '@/lib/queries';
import { BatchProductAssigner } from './BatchProductAssigner';

export const revalidate = 0;

export default async function AdminBatchProductsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [batch, allProducts] = await Promise.all([
    getBatchById(id),
    getProducts({ limit: 200, includeInactive: true }),
  ]);

  if (!batch) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">BATCH PRODUCT ASSIGNMENT</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Sản Phẩm Trong Đợt: {batch.title}
          </h1>
        </div>
        <Link
          href={`/admin/dot-order/${batch.id}`}
          className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ← Quay lại chi tiết đợt
        </Link>
      </div>

      <BatchProductAssigner
        batchId={batch.id}
        assigned={batch.batch_products || []}
        allProducts={allProducts}
      />
    </div>
  );
}
