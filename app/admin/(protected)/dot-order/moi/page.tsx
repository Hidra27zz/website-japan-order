'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { upsertBatchAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminNewBatchPage() {
  const router = useRouter();
  const { setPendingToast, showToast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [openAt, setOpenAt] = useState(new Date().toISOString().slice(0, 16));
  const [closeAt, setCloseAt] = useState(
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 16)
  );
  const [expectedArrival, setExpectedArrival] = useState(
    new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 16)
  );
  const [status, setStatus] = useState<'draft' | 'open' | 'closed' | 'completed' | 'cancelled'>('open');
  const [exchangeRate, setExchangeRate] = useState('175');
  const [shippingNote, setShippingNote] = useState('Đồng giá ship nội địa 30.000đ');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const res = await upsertBatchAction({
      title,
      description: description || null,
      cover_image: coverImage || null,
      open_at: new Date(openAt).toISOString(),
      close_at: new Date(closeAt).toISOString(),
      expected_arrival: expectedArrival ? new Date(expectedArrival).toISOString() : null,
      status,
      exchange_rate: exchangeRate ? Number(exchangeRate) : null,
      shipping_note: shippingNote || null,
    });

    setIsSubmitting(false);
    if (res.ok) {
      setPendingToast('Đã tạo đợt gom hàng mới thành công!', 'success');
      router.push('/admin/dot-order');
      router.refresh();
    } else {
      const err = res.error || 'Không thể lưu đợt order';
      setErrorMsg(err);
      showToast(err, 'error');
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="label-caps text-ink-mute">BATCH CREATOR</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Tạo Đợt Gom Hàng Mới
          </h1>
        </div>
        <Link
          href="/admin/dot-order"
          className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ← Quay lại
        </Link>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-paper border border-stone-200 p-8 space-y-6">
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Tiêu đề đợt order *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Đợt order Tokyo & Ginza — Tháng 12/2026"
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Ngày mở nhận đơn *
            </label>
            <input
              type="datetime-local"
              required
              value={openAt}
              onChange={(e) => setOpenAt(e.target.value)}
              className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Ngày chốt sổ *
            </label>
            <input
              type="datetime-local"
              required
              value={closeAt}
              onChange={(e) => setCloseAt(e.target.value)}
              className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Dự kiến hàng về
            </label>
            <input
              type="datetime-local"
              value={expectedArrival}
              onChange={(e) => setExpectedArrival(e.target.value)}
              className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink"
            >
              <option value="draft">Bản nháp</option>
              <option value="open">Đang mở nhận đơn</option>
              <option value="closed">Đã chốt sổ</option>
              <option value="completed">Đã hoàn tất</option>
              <option value="cancelled">Đã huỷ</option>
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Tỷ giá quy đổi (1 JPY = ? VNĐ)
            </label>
            <input
              type="number"
              step="0.5"
              value={exchangeRate}
              onChange={(e) => setExchangeRate(e.target.value)}
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            URL Ảnh bìa
          </label>
          <input
            type="url"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink"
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
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Mô tả hành trình gom hàng
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div className="pt-4 border-t border-stone-200 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Đang lưu...' : 'Tạo đợt gom hàng →'}
          </button>
        </div>
      </form>
    </div>
  );
}
