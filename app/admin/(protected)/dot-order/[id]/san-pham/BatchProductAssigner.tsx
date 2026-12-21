'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upsertBatchProductAction, removeBatchProductAction } from '@/lib/actions/admin';
import { formatVND, formatJPY } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastProvider';
import type { Product } from '@/types';

interface AssignedRow {
  id: string;
  product_id: string;
  price_jpy?: number | null;
  price_vnd?: number | null;
  stock_limit?: number | null;
  products?: { name: string };
}

export function BatchProductAssigner({
  batchId,
  assigned,
  allProducts,
}: {
  batchId: string;
  assigned: AssignedRow[];
  allProducts: Product[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [priceJpy, setPriceJpy] = useState('');
  const [priceVnd, setPriceVnd] = useState('');
  const [stockLimit, setStockLimit] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const assignedMap = new Map(assigned.map((bp) => [bp.product_id, bp]));

  const openEditor = (productId: string) => {
    const existing = assignedMap.get(productId);
    setEditingProductId(productId);
    setPriceJpy(existing?.price_jpy ? String(existing.price_jpy) : '');
    setPriceVnd(existing?.price_vnd ? String(existing.price_vnd) : '');
    setStockLimit(existing?.stock_limit ? String(existing.stock_limit) : '');
  };

  const handleSave = async (productId: string) => {
    setBusyId(productId);
    const res = await upsertBatchProductAction({
      batch_id: batchId,
      product_id: productId,
      price_jpy: priceJpy ? Number(priceJpy) : null,
      price_vnd: priceVnd ? Number(priceVnd) : null,
      stock_limit: stockLimit ? Number(stockLimit) : null,
      is_available: true,
    });
    setBusyId(null);

    if (res.ok) {
      showToast('Đã lưu sản phẩm vào đợt!', 'success');
      setEditingProductId(null);
      router.refresh();
    } else {
      showToast(res.error || 'Không thể gán sản phẩm.', 'error');
    }
  };

  const handleRemove = async (productId: string) => {
    setBusyId(productId);
    const res = await removeBatchProductAction(batchId, productId);
    setBusyId(null);
    if (res.ok) {
      showToast('Đã gỡ sản phẩm khỏi đợt.', 'info');
      router.refresh();
    } else {
      showToast(res.error || 'Không thể gỡ sản phẩm.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-paper border border-stone-200 p-6 space-y-4">
        <h2 className="font-serif-jp text-xl font-medium text-ink pb-3 border-b border-stone-200">
          Đã gán vào đợt ({assigned.length})
        </h2>
        {assigned.length === 0 ? (
          <p className="text-xs text-ink-mute py-6 text-center">
            Chưa có sản phẩm nào trong đợt này. Chọn sản phẩm bên phải để gán.
          </p>
        ) : (
          <div className="divide-y divide-stone-100">
            {assigned.map((bp) => (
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditor(bp.product_id)}
                    className="px-2 py-1 border border-stone-300 text-ink hover:border-ink"
                  >
                    Sửa giá
                  </button>
                  <button
                    type="button"
                    disabled={busyId === bp.product_id}
                    onClick={() => handleRemove(bp.product_id)}
                    className="px-2 py-1 border border-rose-200 text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    Gỡ
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-paper border border-stone-200 p-6 space-y-4">
        <h2 className="font-serif-jp text-xl font-medium text-ink pb-3 border-b border-stone-200">
          Kho sản phẩm ({allProducts.length})
        </h2>
        <div className="divide-y divide-stone-100">
          {allProducts.map((p) => {
            const isAssigned = assignedMap.has(p.id);
            const isEditing = editingProductId === p.id;
            return (
              <div key={p.id} className="py-3 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-ink">{p.name}</p>
                    <p className="text-ink-mute uppercase text-[10px] tracking-wider">
                      {p.category} · {p.brand || 'Nhật Bản'}
                    </p>
                  </div>
                  {isAssigned ? (
                    <button
                      type="button"
                      onClick={() => openEditor(p.id)}
                      className="text-success font-medium hover:underline"
                    >
                      ✓ Đã gán (Sửa)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEditor(p.id)}
                      className="px-2.5 py-1 bg-ink text-paper hover:bg-vermilion transition-colors"
                    >
                      + Gán vào đợt
                    </button>
                  )}
                </div>

                {isEditing && (
                  <div className="p-3 bg-paper-warm border border-stone-200 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] uppercase text-ink-mute mb-1">Giá JPY</label>
                        <input
                          type="number"
                          min={0}
                          value={priceJpy}
                          onChange={(e) => setPriceJpy(e.target.value)}
                          placeholder="2500"
                          className="w-full bg-paper border border-stone-300 px-2 py-1 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-ink-mute mb-1">Giá VNĐ</label>
                        <input
                          type="number"
                          min={0}
                          value={priceVnd}
                          onChange={(e) => setPriceVnd(e.target.value)}
                          placeholder="450000"
                          className="w-full bg-paper border border-stone-300 px-2 py-1 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-ink-mute mb-1">Giới hạn SL</label>
                        <input
                          type="number"
                          min={0}
                          value={stockLimit}
                          onChange={(e) => setStockLimit(e.target.value)}
                          placeholder="Không GH"
                          className="w-full bg-paper border border-stone-300 px-2 py-1 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProductId(null)}
                        className="px-3 py-1 border border-stone-300 text-ink-mute"
                      >
                        Huỷ
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => handleSave(p.id)}
                        className="px-3 py-1 bg-ink text-paper hover:bg-vermilion disabled:opacity-50"
                      >
                        {busyId === p.id ? 'Đang lưu...' : 'Lưu'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
