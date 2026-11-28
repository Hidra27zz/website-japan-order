import React from 'react';
import Link from 'next/link';
import { getCustomers } from '@/lib/queries';
import { formatDate } from '@/lib/utils';

export const revalidate = 0;

export default async function AdminCustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">CUSTOMER DIRECTORY</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Danh Sách Khách Hàng ({customers.length})
          </h1>
        </div>
      </div>

      <div className="bg-paper border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-paper-warm/50 text-ink-mute uppercase tracking-wider">
                <th className="py-3 px-4">Tên khách hàng</th>
                <th className="py-3 px-4">SĐT / Zalo</th>
                <th className="py-3 px-4">Địa chỉ</th>
                <th className="py-3 px-4">Ghi chú</th>
                <th className="py-3 px-4">Ngày tạo</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-paper-warm/40">
                  <td className="py-3 px-4 font-medium text-ink">{c.name}</td>
                  <td className="py-3 px-4 font-mono text-ink-soft">
                    {c.phone || c.zalo || '—'}
                  </td>
                  <td className="py-3 px-4 text-ink-soft max-w-[240px] truncate">
                    {c.address || '—'}
                  </td>
                  <td className="py-3 px-4 text-ink-mute max-w-[200px] truncate">
                    {c.note || '—'}
                  </td>
                  <td className="py-3 px-4 text-ink-mute">
                    {formatDate(c.created_at)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/admin/khach-hang/${c.id}`}
                      className="text-ink hover:text-vermilion font-medium hover:underline"
                    >
                      Chi tiết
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
