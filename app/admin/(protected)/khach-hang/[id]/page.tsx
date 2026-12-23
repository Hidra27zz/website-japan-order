import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCustomerById, getOrdersByCustomerId } from '@/lib/queries';
import { formatDate, formatVND } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { CustomerAdminEditor } from './CustomerAdminEditor';

export const revalidate = 0;

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [customer, orders] = await Promise.all([
    getCustomerById(id),
    getOrdersByCustomerId(id),
  ]);

  if (!customer) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="label-caps text-ink-mute">
            CUSTOMER PROFILE · THAM GIA {formatDate(customer.created_at)}
          </span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            {customer.name}
          </h1>
        </div>
        <Link
          href="/admin/khach-hang"
          className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ← Quay lại danh sách
        </Link>
      </div>

      <CustomerAdminEditor customer={customer} />

      <div className="bg-paper border border-stone-200 p-6 space-y-4">
        <h2 className="font-serif-jp text-lg font-medium text-ink pb-2 border-b border-stone-200">
          Lịch Sử Đặt Hàng ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-xs text-ink-mute py-4 text-center">
            Khách hàng chưa có đơn đặt hàng nào.
          </p>
        ) : (
          <div className="divide-y divide-stone-100 text-xs">
            {orders.map((o) => {
              const meta = ORDER_STATUS_LABELS[o.status] || {
                label: o.status,
                color: 'bg-stone-100 text-stone-800',
              };
              return (
                <div key={o.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <Link
                      href={`/admin/don-hang/${o.id}`}
                      className="font-mono font-medium text-ink hover:text-vermilion hover:underline"
                    >
                      {o.code}
                    </Link>
                    <p className="text-ink-mute mt-0.5">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-serif-jp font-semibold text-ink">
                      {formatVND(o.total)}
                    </span>
                    <span className={`px-2 py-0.5 text-[11px] font-medium ${meta.color}`}>
                      {meta.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
