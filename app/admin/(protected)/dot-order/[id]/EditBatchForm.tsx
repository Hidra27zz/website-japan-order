'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upsertBatchAction, deleteBatchAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';
import type { OrderBatch, BatchStatus } from '@/types';

function toDatetimeLocal(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EditBatchForm({ batch }: { batch: OrderBatch }) {
  const router = useRouter();
  const { setPendingToast, showToast } = useToast();
  const [deleting, setDeleting] = useState(false);
  const [title, setTitle] = useState(batch.title);
  const [description, setDescription] = useState(batch.description || '');
  const [coverImage, setCoverImage] = useState(batch.cover_image || '');
  const [openAt, setOpenAt] = useState(toDatetimeLocal(batch.open_at));
  const [closeAt, setCloseAt] = useState(toDatetimeLocal(batch.close_at));
  const [expectedArrival, setExpectedArrival] = useState(toDatetimeLocal(batch.expected_arrival));
  const [status, setStatus] = useState<BatchStatus>(batch.status);
  const [exchangeRate, setExchangeRate] = useState(batch.exchange_rate ? String(batch.exchange_rate) : '');
  const [shippingNote, setShippingNote] = useState(batch.shipping_note || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await upsertBatchAction({
      id: batch.id,
      slug: batch.slug,
      title,
      description: description || null,
      cover_image: coverImage.trim() || null,
      open_at: new Date(openAt).toISOString(),
      close_at: new Date(closeAt).toISOString(),
      expected_arrival: expectedArrival ? new Date(expectedArrival).toISOString() : null,
      status,
      exchange_rate: exchangeRate ? Number(exchangeRate) : null,
      shipping_note: shippingNote || null,
    });
    setSaving(false);

    if (res.ok) {
      showToast('Đã cập nhật đợt gom hàng!', 'success');
      router.refresh();
    } else {
      showToast(res.error || 'Không thể cập nhật đợt gom hàng.', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-paper border border-stone-200 p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Tiêu đề đợt order *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Trạng thái
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as BatchStatus)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          >
            <option value="draft">Bản nháp</option>
            <option value="open">Đang mở nhận đơn</option>
            <option value="closed">Đã chốt sổ</option>
            <option value="completed">Đã hoàn tất</option>
            <option value="cancelled">Đã huỷ</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Ngày mở đơn *
          </label>
          <input
            type="datetime-local"
            required
            value={openAt}
            onChange={(e) => setOpenAt(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Ngày chốt đơn *
          </label>
          <input
            type="datetime-local"
            required
            value={closeAt}
            onChange={(e) => setCloseAt(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Dự kiến về VN
          </label>
          <input
            type="datetime-local"
            value={expectedArrival}
            onChange={(e) => setExpectedArrival(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Tỷ giá (1 JPY = ? VNĐ)
          </label>
          <input
            type="number"
            step="0.1"
            value={exchangeRate}
            onChange={(e) => setExchangeRate(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2 text-sm text-ink font-mono focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Ảnh bìa (URL)
          </label>
          <input
            type="url"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
          Mô tả đợt gom
        </label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
          Ghi chú vận chuyển
        </label>
        <input
          type="text"
          value={shippingNote}
          onChange={(e) => setShippingNote(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div className="pt-2 flex items-center justify-between gap-4">
        <button
          type="button"
          disabled={deleting || saving}
          onClick={async () => {
            if (!confirm(`Xoá đợt gom hàng "${batch.title}"?`)) return;
            setDeleting(true);
            const res = await deleteBatchAction(batch.id);
            setDeleting(false);
            if (res.ok) {
              setPendingToast('Đã xoá đợt gom hàng.', 'info');
              router.refresh();
              router.push('/admin/dot-order');
            } else {
              showToast(res.error || 'Không thể xoá đợt gom.', 'error');
            }
          }}
          className="px-4 py-2.5 border border-rose-300 text-rose-700 text-xs uppercase tracking-widest font-medium hover:bg-rose-50 disabled:opacity-50 transition-colors"
        >
          {deleting ? 'Đang xoá...' : 'Xoá đợt gom'}
        </button>

        <button
          type="submit"
          disabled={saving || deleting}
          className="px-6 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors disabled:opacity-50"
        >
          {saving ? 'Đang lưu...' : 'Lưu thay đổi đợt gom'}
        </button>
      </div>
    </form>
  );
}
