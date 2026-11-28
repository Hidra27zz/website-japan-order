'use client';

import React, { useState } from 'react';
import { createPublicOrder } from '@/lib/actions/orders';
import { formatVND } from '@/lib/utils';
import { HankoStamp } from './HankoStamp';
import type { Product, OrderBatch } from '@/types';

interface OrderFormProps {
  products: Product[];
  batches: OrderBatch[];
  prefilledProduct?: Product | null;
}

export function OrderForm({
  products,
  batches,
  prefilledProduct,
}: OrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerZalo, setCustomerZalo] = useState('');
  const [address, setAddress] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    batches[0]?.id || ''
  );

  // Danh sách sản phẩm trong giỏ order
  const [items, setItems] = useState<
    { product_id: string; name: string; qty: number; price_vnd: number }[]
  >(
    prefilledProduct
      ? [
          {
            product_id: prefilledProduct.id,
            name: prefilledProduct.name,
            qty: 1,
            price_vnd: 500000, // Giá ước tính
          },
        ]
      : []
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const shippingFee = 30000;
  const subtotal = items.reduce(
    (sum, item) => sum + item.price_vnd * item.qty,
    0
  );
  const total = subtotal + (items.length > 0 ? shippingFee : 0);

  const handleAddItem = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setItems((prev) => {
      const exist = prev.find((i) => i.product_id === productId);
      if (exist) {
        return prev.map((i) =>
          i.product_id === productId ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          product_id: prod.id,
          name: prod.name,
          qty: 1,
          price_vnd: 500000,
        },
      ];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.product_id === productId) {
            const newQty = i.qty + delta;
            return newQty > 0 ? { ...i, qty: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as any
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setErrorMessage('Vui lòng chọn ít nhất một sản phẩm cần order.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const res = await createPublicOrder({
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_zalo: customerZalo || customerPhone,
      address,
      batch_id: selectedBatchId || null,
      items,
      admin_note: adminNote,
      shipping_fee: shippingFee,
    });

    setIsSubmitting(false);

    if (res.ok) {
      setSuccessOrder(res.order || { code: 'DH2026-X' });
    } else {
      setErrorMessage(res.error || 'Có lỗi xảy ra khi tạo đơn hàng.');
    }
  };

  if (successOrder) {
    return (
      <div className="bg-paper border border-stone-200 p-8 md:p-12 text-center max-w-2xl mx-auto space-y-6">
        <HankoStamp text="受取" size="md" />
        <h2 className="font-serif-jp text-3xl text-ink font-medium">
          Đã Nhận Yêu Cầu Order!
        </h2>
        <p className="text-ink-soft text-sm leading-relaxed">
          Cảm ơn bạn <span className="font-semibold text-ink">{customerName}</span>. Đơn hàng mã{' '}
          <span className="font-mono font-bold text-vermilion">
            {successOrder.code || 'DH-MỚI'}
          </span>{' '}
          đã được ghi nhận vào hệ thống.
        </p>

        <div className="bg-paper-warm p-6 border border-stone-200 text-left text-xs space-y-3">
          <p className="font-medium text-ink uppercase tracking-wider">
            Bước tiếp theo để xác nhận cọc:
          </p>
          <p className="text-ink-soft">
            1. Shop sẽ chủ động nhắn tin Zalo / gọi điện qua số{' '}
            <strong className="text-ink">{customerPhone}</strong> trong vòng 24 giờ.
          </p>
          <p className="text-ink-soft">
            2. Thông tin số tài khoản cọc 50%:
            <br />
            <strong>Vietcombank</strong> — <code>0123456789</code> — <strong>NGUYEN THI MINH</strong>
            <br />
            Nội dung CK: <code className="text-vermilion">{successOrder.code || 'DH2026'} {customerPhone}</code>
          </p>
        </div>

        <button
          onClick={() => {
            setSuccessOrder(null);
            setItems([]);
          }}
          className="px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
        >
          Đặt thêm đơn khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
      {/* Cột trái: Thông tin khách hàng */}
      <div className="lg:col-span-7 space-y-6">
        <h3 className="font-serif-jp text-2xl text-ink font-medium pb-3 border-b border-stone-200">
          Thông Tin Người Đặt
        </h3>

        {errorMessage && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            {errorMessage}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Họ và tên <span className="text-vermilion">*</span>
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Phương Linh"
              className="w-full bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Số điện thoại / Zalo <span className="text-vermilion">*</span>
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0901234567"
                className="w-full bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Link Facebook hoặc Zalo phụ
              </label>
              <input
                type="text"
                value={customerZalo}
                onChange={(e) => setCustomerZalo(e.target.value)}
                placeholder="Không bắt buộc"
                className="w-full bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Địa chỉ nhận hàng tại Việt Nam
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
              className="w-full bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          {batches.length > 0 && (
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Chọn đợt gom hàng áp dụng
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.status === 'open' ? 'Đang mở' : 'Đã đóng'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Ghi chú thêm cho chủ shop
            </label>
            <textarea
              rows={3}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Lưu ý về size, màu sắc hoặc dặn dò khi đóng gói..."
              className="w-full bg-paper border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>
        </div>
      </div>

      {/* Cột phải: Danh sách món đồ & Tổng cộng */}
      <div className="lg:col-span-5 space-y-6">
        <h3 className="font-serif-jp text-2xl text-ink font-medium pb-3 border-b border-stone-200">
          Danh Sách Món Order
        </h3>

        {/* Bộ chọn thêm sản phẩm nhanh */}
        <div className="space-y-2">
          <label className="label-caps text-ink-mute">Thêm sản phẩm khác vào đơn</label>
          <select
            onChange={(e) => {
              if (e.target.value) {
                handleAddItem(e.target.value);
                e.target.value = '';
              }
            }}
            defaultValue=""
            className="w-full bg-paper border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
          >
            <option value="" disabled>
              + Chọn món từ danh mục có sẵn...
            </option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Danh sách các item trong đơn */}
        <div className="divide-y divide-stone-200 border border-stone-200 bg-paper-warm">
          {items.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-mute">
              Chưa có sản phẩm nào. Hãy chọn món phía trên.
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product_id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink leading-snug">
                    {item.name}
                  </p>
                  <p className="text-xs text-ink-mute mt-1 font-serif-jp">
                    {formatVND(item.price_vnd)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateQty(item.product_id, -1)}
                    className="h-7 w-7 border border-stone-300 bg-paper flex items-center justify-center text-sm hover:border-ink"
                  >
                    −
                  </button>
                  <span className="text-xs font-semibold w-5 text-center">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateQty(item.product_id, 1)}
                    className="h-7 w-7 border border-stone-300 bg-paper flex items-center justify-center text-sm hover:border-ink"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tính tiền */}
        <div className="bg-paper p-6 border border-stone-200 space-y-3">
          <div className="flex justify-between text-xs text-ink-soft">
            <span>Tạm tính hàng:</span>
            <span className="font-medium text-ink font-serif-jp">{formatVND(subtotal)}</span>
          </div>
          <div className="flex justify-between text-xs text-ink-soft">
            <span>Phí ship nội địa VN:</span>
            <span className="font-medium text-ink font-serif-jp">
              {items.length > 0 ? formatVND(shippingFee) : '0 ₫'}
            </span>
          </div>
          <div className="h-[1px] bg-stone-200 my-2" />
          <div className="flex justify-between text-base font-semibold text-ink">
            <span>Tổng thanh toán:</span>
            <span className="text-vermilion font-serif-jp text-lg">
              {formatVND(total)}
            </span>
          </div>
          <p className="text-[11px] text-ink-mute">
            * Mức cọc yêu cầu tối thiểu 50%: <strong>{formatVND(Math.round(total * 0.5))}</strong>
          </p>

          <button
            type="submit"
            disabled={isSubmitting || items.length === 0}
            className="w-full mt-4 py-4 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Đang gửi thông tin...' : 'Gửi đơn đặt hàng →'}
          </button>
        </div>
      </div>
    </form>
  );
}
