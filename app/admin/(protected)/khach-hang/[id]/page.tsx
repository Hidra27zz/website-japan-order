import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCustomerById } from '@/lib/queries';
import { formatDate } from '@/lib/utils';

export const revalidate = 0;

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerById(id);

  if (!customer) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="label-caps text-ink-mute">CUSTOMER PROFILE</span>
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

      <div className="bg-paper border border-stone-200 p-8 space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Số điện thoại</p>
            <p className="font-mono font-medium text-ink mt-1">{customer.phone || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Zalo</p>
            <p className="font-medium text-ink mt-1">{customer.zalo || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Facebook</p>
            <p className="font-medium text-ink mt-1">{customer.facebook || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Ngày tham gia</p>
            <p className="font-medium text-ink mt-1">{formatDate(customer.created_at)}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-stone-200">
          <p className="text-xs text-ink-mute uppercase tracking-wider">Địa chỉ giao hàng</p>
          <p className="text-ink mt-1">{customer.address || 'Chưa cập nhật'}</p>
        </div>

        <div className="pt-4 border-t border-stone-200">
          <p className="text-xs text-ink-mute uppercase tracking-wider">Ghi chú chăm sóc</p>
          <p className="text-ink-soft mt-1">{customer.note || 'Không có ghi chú'}</p>
        </div>
      </div>
    </div>
  );
}
