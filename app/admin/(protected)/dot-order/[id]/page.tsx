import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBatchById } from '@/lib/queries';
import { BatchStatusBadge } from '@/components/public/BatchStatusBadge';
import { formatDate } from '@/lib/utils';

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
          <span className="label-caps text-ink-mute">BATCH DETAIL</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            {batch.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/dot-order/${batch.id}/san-pham`}
            className="px-4 py-2 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
          >
            Gán sản phẩm vào đợt
          </Link>
          <Link
            href="/admin/dot-order"
            className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
          >
            ← Quay lại
          </Link>
        </div>
      </div>

      <div className="bg-paper border border-stone-200 p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-stone-200">
          <BatchStatusBadge status={batch.status} />
          <span className="text-xs text-ink-mute font-mono">
            Tỷ giá: {batch.exchange_rate ? `1 JPY = ${batch.exchange_rate} VNĐ` : 'Chưa đặt'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
          <div>
            <p className="text-ink-mute uppercase tracking-wider mb-1">Ngày mở đơn</p>
            <p className="font-medium text-ink text-sm">{formatDate(batch.open_at)}</p>
          </div>
          <div>
            <p className="text-ink-mute uppercase tracking-wider mb-1">Ngày chốt đơn</p>
            <p className="font-medium text-vermilion text-sm">{formatDate(batch.close_at)}</p>
          </div>
          <div>
            <p className="text-ink-mute uppercase tracking-wider mb-1">Dự kiến về VN</p>
            <p className="font-medium text-ink text-sm">{formatDate(batch.expected_arrival)}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-stone-200 space-y-2">
          <p className="label-caps text-ink">Mô tả đợt gom</p>
          <p className="text-sm text-ink-soft whitespace-pre-wrap leading-relaxed">
            {batch.description || 'Chưa có mô tả chi tiết.'}
          </p>
        </div>

        <div className="pt-4 border-t border-stone-200 space-y-2">
          <p className="label-caps text-ink">Ghi chú vận chuyển</p>
          <p className="text-sm text-ink-soft">{batch.shipping_note || '—'}</p>
        </div>
      </div>
    </div>
  );
}
