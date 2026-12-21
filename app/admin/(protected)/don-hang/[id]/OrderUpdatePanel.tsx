'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateOrderStatusAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';
import type { Order } from '@/types';

export function OrderUpdatePanel({ order }: { order: Order }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [status, setStatus] = useState(order.status);
  const [deposit, setDeposit] = useState(String(order.deposit || 0));
  const [note, setNote] = useState(order.admin_note || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const parsedDeposit = parseInt(deposit.replace(/\D/g, ''), 10) || 0;
    const res = await updateOrderStatusAction(order.id, status, parsedDeposit, note);
    setSaving(false);

    if (res.ok) {
      showToast('Đã cập nhật đơn hàng thành công!', 'success');
      router.refresh();
    } else {
      showToast(res.error || 'Không thể cập nhật đơn hàng.', 'error');
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-paper border border-stone-200 p-6 space-y-4">
      <h3 className="label-caps text-ink pb-2 border-b border-stone-200">
        Cập Nhật Xử Lý Đơn
      </h3>

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink-mute mb-1">
          Trạng thái đơn
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as Order['status'])}
          className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
        >
          <option value="new">Mới nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="deposited">Đã cọc</option>
          <option value="ordered">Đã mua tại Nhật</option>
          <option value="shipping">Đang bay về VN</option>
          <option value="arrived">Đã về kho</option>
          <option value="done">Hoàn tất</option>
          <option value="cancelled">Huỷ đơn</option>
        </select>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink-mute mb-1">
          Tiền đã cọc (VNĐ)
        </label>
        <input
          type="number"
          min={0}
          value={deposit}
          onChange={(e) => setDeposit(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink font-mono focus:outline-none focus:border-ink"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-ink-mute mb-1">
          Ghi chú nội bộ
        </label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ghi chú xác nhận cọc, mã vận đơn, lưu ý..."
          className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors disabled:opacity-50"
      >
        {saving ? 'Đang lưu...' : 'Lưu cập nhật'}
      </button>
    </form>
  );
}
