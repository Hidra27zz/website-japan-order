import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBatchById, getProducts } from '@/lib/queries';
import { formatVND, formatJPY } from '@/lib/utils';

export const revalidate = 0;

export default async function AdminBatchProductsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [batch, allProducts] = await Promise.all([
    getBatchById(id),
    getProducts({ limit: 100 }),
  ]);

  if (!batch) {
    notFound();
  }

  const assigned = batch.batch_products || [];
  const assignedIds = new Set(assigned.map((bp: { product_id: string }) => bp.product_id));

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cột 1: Sản phẩm đã gán */}
        <div className="bg-paper border border-stone-200 p-6 space-y-4">
          <h2 className="font-serif-jp text-xl font-medium text-ink pb-3 border-b border-stone-200">
            Đã gán vào đợt ({assigned.length})
          </h2>
          {assigned.length === 0 ? (
            <p className="text-xs text-ink-mute py-6 text-center">
              Chưa có sản phẩm nào trong đợt này.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {assigned.map((bp: { id: string; price_jpy?: number | null; price_vnd?: number | null; stock_limit?: number | null; products?: { name: string } }) => (
                <div key={bp.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-ink">{bp.products?.name || 'Sản phẩm'}</p>
                    <p className="text-ink-mute mt-0.5">
                      {bp.price_jpy ? formatJPY(bp.price_jpy) : '—'} ·{' '}
                      <span className="text-vermilion font-medium">
                        {bp.price_vnd ? formatVND(bp.price_vnd) : 'Chưa định giá'}
                      </span>
                      {bp.stock_limit ? ` · Giới hạn: ${bp.stock_limit}` : ''}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-paper-warm border border-stone-200 text-[10px] uppercase tracking-wider">
                    Đang mở
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cột 2: Kho sản phẩm có sẵn */}
        <div className="bg-paper border border-stone-200 p-6 space-y-4">
          <h2 className="font-serif-jp text-xl font-medium text-ink pb-3 border-b border-stone-200">
            Kho sản phẩm ({allProducts.length})
          </h2>
          <div className="divide-y divide-stone-100">
            {allProducts.map((p) => {
              const isAssigned = assignedIds.has(p.id);
              return (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-medium text-ink">{p.name}</p>
                    <p className="text-ink-mute uppercase text-[10px] tracking-wider">
                      {p.category} · {p.brand || 'Nhật Bản'}
                    </p>
                  </div>
                  {isAssigned ? (
                    <span className="text-success font-medium">✓ Đã có trong đợt</span>
                  ) : (
                    <span className="px-2.5 py-1 border border-stone-300 text-ink-soft">
                      Sẵn sàng gán
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
