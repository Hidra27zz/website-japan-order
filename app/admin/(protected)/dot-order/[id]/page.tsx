import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBatchById } from '@/lib/queries';
import { BatchStatusBadge } from '@/components/public/BatchStatusBadge';
import { EditBatchForm } from './EditBatchForm';

export const revalidate = 0;

export default async function AdminBatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const batch = await getBatchById(id);

  if (!batch) {
    notFound();
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="label-caps text-ink-mute">BATCH EDITOR</span>
            <BatchStatusBadge status={batch.status} />
          </div>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            {batch.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/dot-order/${batch.id}/san-pham`}
            className="px-4 py-2 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
          >
            Gán sản phẩm vào đợt ({batch.batch_products?.length || 0})
          </Link>
          <Link
            href="/admin/dot-order"
            className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
          >
            ← Quay lại
          </Link>
        </div>
      </div>

      <EditBatchForm batch={batch} />
    </div>
  );
}
