'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateCustomerAdminAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';
import type { Customer } from '@/types';

export function CustomerAdminEditor({ customer }: { customer: Customer }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone || '');
  const [zalo, setZalo] = useState(customer.zalo || '');
  const [facebook, setFacebook] = useState(customer.facebook || '');
  const [address, setAddress] = useState(customer.address || '');
  const [note, setNote] = useState(customer.note || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateCustomerAdminAction(customer.id, {
      name,
      phone,
      zalo,
      facebook,
      address,
      note,
    });
    setSaving(false);

    if (res.ok) {
      showToast('Đã lưu thông tin khách hàng!', 'success');
      router.refresh();
    } else {
      showToast(res.error || 'Không thể lưu khách hàng.', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-paper border border-stone-200 p-8 space-y-5 text-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-ink-mute uppercase tracking-wider mb-1">
            Tên khách hàng *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-mute uppercase tracking-wider mb-1">
            Số điện thoại
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-mute uppercase tracking-wider mb-1">
            Zalo
          </label>
          <input
            type="text"
            value={zalo}
            onChange={(e) => setZalo(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs text-ink-mute uppercase tracking-wider mb-1">
            Facebook
          </label>
          <input
            type="text"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-ink-mute uppercase tracking-wider mb-1">
          Địa chỉ giao hàng
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div>
        <label className="block text-xs text-ink-mute uppercase tracking-wider mb-1">
          Ghi chú chăm sóc khách hàng
        </label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Sở thích, lưu ý giao hàng, lịch sử cọc..."
          className="w-full bg-paper-warm border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors disabled:opacity-50"
        >
          {saving ? 'Đang lưu...' : 'Lưu hồ sơ khách hàng'}
        </button>
      </div>
    </form>
  );
}
