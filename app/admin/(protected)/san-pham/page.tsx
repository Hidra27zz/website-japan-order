import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts } from '@/lib/queries';

export const revalidate = 0;

export default async function AdminProductsPage() {
  const products = await getProducts({ limit: 200, includeInactive: true });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">CATALOG MANAGEMENT</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Quản Lý Sản Phẩm ({products.length})
          </h1>
        </div>

        <Link
          href="/admin/san-pham/moi"
          className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors inline-block text-center"
        >
          + Thêm sản phẩm mới
        </Link>
      </div>

      {/* Bảng danh sách sản phẩm */}
      <div className="bg-paper border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-paper-warm/50 text-ink-mute uppercase tracking-wider">
                <th className="py-3 px-4 w-16">Ảnh</th>
                <th className="py-3 px-4">Tên sản phẩm</th>
                <th className="py-3 px-4">Tên tiếng Nhật</th>
                <th className="py-3 px-4">Danh mục</th>
                <th className="py-3 px-4">Thương hiệu</th>
                <th className="py-3 px-4 text-center">Nổi bật</th>
                <th className="py-3 px-4 text-center">Hiển thị</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-paper-warm/40">
                  <td className="py-3 px-4">
                    <div className="relative h-12 w-12 bg-paper-warm border border-stone-200 overflow-hidden">
                      <Image
                        src={p.images?.[0] || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80'}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-ink max-w-[200px] truncate">
                    {p.name}
                  </td>
                  <td className="py-3 px-4 text-ink-mute italic font-serif-jp">
                    {p.name_jp || '—'}
                  </td>
                  <td className="py-3 px-4 uppercase tracking-wider text-[11px] text-ink-soft">
                    {p.category}
                  </td>
                  <td className="py-3 px-4 text-ink-soft">{p.brand || '—'}</td>
                  <td className="py-3 px-4 text-center">
                    {p.is_featured ? (
                      <span className="text-vermilion font-bold">✓</span>
                    ) : (
                      <span className="text-stone-300">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {p.is_active ? (
                      <span className="text-success font-bold">Hiện</span>
                    ) : (
                      <span className="text-rose-600">Ẩn</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <Link
                      href={`/san-pham/${p.slug}`}
                      target="_blank"
                      className="text-ink-mute hover:text-ink hover:underline"
                    >
                      Xem
                    </Link>
                    <Link
                      href={`/admin/san-pham/${p.id}`}
                      className="text-ink hover:text-vermilion hover:underline font-medium"
                    >
                      Sửa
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
