import React from 'react';
import Link from 'next/link';
import { getBatches } from '@/lib/queries';
import { formatDate } from '@/lib/utils';
import { BatchStatusBadge } from '@/components/public/BatchStatusBadge';

export const revalidate = 0;

export default async function AdminBatchesPage() {
  const batches = await getBatches(undefined, true);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">BATCH CAMPAIGNS</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Quản Lý Đợt Gom Hàng ({batches.length})
          </h1>
        </div>

        <Link
          href="/admin/dot-order/moi"
          className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors inline-block text-center"
        >
          + Tạo đợt gom mới
        </Link>
      </div>

      <div className="bg-paper border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-paper-warm/50 text-ink-mute uppercase tracking-wider">
                <th className="py-3 px-4">Tiêu đề đợt</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Ngày mở</th>
                <th className="py-3 px-4">Ngày chốt</th>
                <th className="py-3 px-4">Dự kiến về</th>
                <th className="py-3 px-4">Tỷ giá JPY</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {batches.map((b) => (
                <tr key={b.id} className="hover:bg-paper-warm/40">
                  <td className="py-3 px-4 font-medium text-ink">
                    <Link
                      href={`/admin/dot-order/${b.id}`}
                      className="hover:text-vermilion hover:underline"
                    >
                      {b.title}
                    </Link>
                  </td>
                  <td className="py-3 px-4">
                    <BatchStatusBadge status={b.status} />
                  </td>
                  <td className="py-3 px-4 text-ink-soft">{formatDate(b.open_at)}</td>
                  <td className="py-3 px-4 text-vermilion font-medium">
                    {formatDate(b.close_at)}
                  </td>
                  <td className="py-3 px-4 text-ink-soft">
                    {formatDate(b.expected_arrival)}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium">
                    {b.exchange_rate ? `1 JPY = ${b.exchange_rate}đ` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <Link
                      href={`/admin/dot-order/${b.id}/san-pham`}
                      className="text-xs text-ink-mute hover:text-ink font-medium"
                    >
                      Gán SP
                    </Link>
                    <Link
                      href={`/admin/dot-order/${b.id}`}
                      className="text-xs text-ink hover:text-vermilion font-medium underline"
                    >
                      Chỉnh sửa
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
