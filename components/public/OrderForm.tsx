'use client';

import React, { useState } from 'react';
import { createPublicOrder } from '@/lib/actions/orders';
import { formatVND } from '@/lib/utils';
import { HankoStamp } from './HankoStamp';
import { useToast } from '@/components/ui/ToastProvider';
import type { Product, OrderBatch } from '@/types';
import type { CustomerSession } from '@/lib/auth/session';
import type { SiteSettings } from '@/lib/settings';

interface FormOrderItem {
  product_id: string;
  name: string;
  qty: number;
  price_vnd: number;
  is_custom?: boolean;
  link?: string;
  note?: string;
}

interface OrderFormProps {
  products: Product[];
  batches: OrderBatch[];
  prefilledProduct?: Product | null;
  customer?: CustomerSession | null;
  settings?: SiteSettings | null;
  priceMap?: Record<string, number>;
}

export function OrderForm({
  products,
  batches,
  prefilledProduct,
  customer,
  settings,
  priceMap = {},
}: OrderFormProps) {
  const { showToast } = useToast();
  const [customerName, setCustomerName] = useState(customer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(customer?.phone || '');
  const [customerZalo, setCustomerZalo] = useState(customer?.phone || '');
  const [address, setAddress] = useState(customer?.address || '');
  const [adminNote, setAdminNote] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    batches[0]?.id || ''
  );

  const shippingFee = settings?.shippingFee || 30000;
  const depositPercent = settings?.depositPercent || 50;

  const [items, setItems] = useState<FormOrderItem[]>(
    prefilledProduct
      ? [
          {
            product_id: prefilledProduct.id,
            name: prefilledProduct.name,
            qty: 1,
            price_vnd: priceMap[prefilledProduct.id] ?? 0,
          },
        ]
      : []
  );

  // Chế độ thêm món: catalog (từ danh mục) hoặc custom (tự điền sản phẩm khác)
  const [addMode, setAddMode] = useState<'catalog' | 'custom'>('catalog');
  const [customName, setCustomName] = useState('');
  const [customLink, setCustomLink] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customQty, setCustomQty] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [customError, setCustomError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState<{ code?: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const subtotal = items.reduce(
    (sum, item) => sum + item.price_vnd * item.qty,
    0
  );
  const total = subtotal + (items.length > 0 ? shippingFee : 0);
  const hasZeroPriceItems = items.some((i) => i.price_vnd === 0);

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
          price_vnd: priceMap[prod.id] ?? 0,
        },
      ];
    });
    showToast(`Đã thêm "${prod.name}" vào đơn hàng.`, 'success');
  };

  const handleAddCustomItem = () => {
    if (!customName.trim()) {
      setCustomError('Vui lòng nhập tên sản phẩm bạn muốn nhờ order.');
      return;
    }
    setCustomError('');
    const rawPrice = parseInt(customPrice.replace(/\D/g, ''), 10);
    const price = isNaN(rawPrice) ? 0 : rawPrice;

    const newItem: FormOrderItem = {
      product_id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: customName.trim(),
      qty: Math.max(1, customQty),
      price_vnd: price,
      is_custom: true,
      link: customLink.trim() || undefined,
      note: customNote.trim() || undefined,
    };

    setItems((prev) => [...prev, newItem]);
    showToast(`Đã thêm món order riêng "${customName.trim()}".`, 'success');
    setCustomName('');
    setCustomLink('');
    setCustomPrice('');
    setCustomQty(1);
    setCustomNote('');
  };

  const handleRemoveItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
    showToast('Đã xoá sản phẩm khỏi đơn hàng.', 'info');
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
        .filter((item): item is NonNullable<typeof item> => item !== null)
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
      showToast('Gửi đơn đặt hàng thành công!', 'success');
    } else {
      const err = res.error || 'Có lỗi xảy ra khi tạo đơn hàng.';
      setErrorMessage(err);
      showToast(err, 'error');
    }
  };

  if (successOrder) {
    const bankName = settings?.bankName || 'Vietcombank';
    const bankAccount = settings?.bankAccount || '0123456789';
    const bankOwner = settings?.bankOwner || 'NGUYEN THI MINH';

    return (
      <div className="bg-paper border border-stone-200 p-8 md:p-12 text-center max-w-2xl mx-auto space-y-6">
        <HankoStamp text="ĐÃ NHẬN" size="md" />
        <h2 className="text-2xl md:text-3xl text-ink font-semibold">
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
          <p className="font-semibold text-ink uppercase tracking-wider">
            Bước tiếp theo để xác nhận cọc:
          </p>
          <p className="text-ink-soft">
            1. Shop sẽ chủ động nhắn tin Zalo / gọi điện qua số{' '}
            <strong className="text-ink">{customerPhone}</strong> trong vòng 24 giờ.
          </p>
          <p className="text-ink-soft">
            2. Thông tin số tài khoản cọc {depositPercent}%:
            <br />
            <strong>{bankName}</strong> — <code>{bankAccount}</code> — <strong>{bankOwner}</strong>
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
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
      <div className="lg:col-span-7 space-y-6">
        <h3 className="font-serif-jp text-2xl text-ink font-medium pb-3 border-b border-stone-200">
          Thông Tin Người Đặt
        </h3>

        {errorMessage && (
          <div className="p-4 border-l-2 border-vermilion bg-vermilion-bg/40 text-vermilion text-xs">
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

      <div className="lg:col-span-5 space-y-6">
        <h3 className="font-serif-jp text-2xl text-ink font-medium pb-3 border-b border-stone-200">
          Danh Sách Món Order
        </h3>

        {/* Chuyển đổi giữa Chọn từ danh mục và Tự điền sản phẩm order riêng */}
        <div className="space-y-3">
          <div className="flex border-b border-stone-200">
            <button
              type="button"
              onClick={() => setAddMode('catalog')}
              className={`pb-2.5 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
                addMode === 'catalog'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-ink-mute hover:text-ink'
              }`}
            >
              Chọn từ danh mục
            </button>
            <button
              type="button"
              onClick={() => setAddMode('custom')}
              className={`pb-2.5 px-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                addMode === 'custom'
                  ? 'border-vermilion text-vermilion'
                  : 'border-transparent text-ink-mute hover:text-ink'
              }`}
            >
              <span>+ Tự điền món order riêng</span>
              <span className="bg-vermilion text-paper text-[9px] px-1.5 py-0.2 rounded-full font-bold">
                MỚI
              </span>
            </button>
          </div>

          {addMode === 'catalog' ? (
            <div className="space-y-1.5">
              <label className="text-xs text-ink-mute">
                Chọn món từ danh mục có sẵn trên website:
              </label>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddItem(e.target.value);
                    e.target.value = '';
                  }
                }}
                defaultValue=""
                className="w-full bg-paper border border-stone-300 px-3 py-2.5 text-xs text-ink focus:outline-none focus:border-ink"
              >
                <option value="" disabled>
                  + Bấm vào đây để chọn món...
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="bg-paper-warm border border-stone-300 p-4 space-y-3 text-xs">
              <p className="font-semibold text-ink">
                Tự điền sản phẩm bạn muốn nhờ shop order xách tay từ Nhật:
              </p>

              {customError && (
                <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {customError}
                </div>
              )}

              <div>
                <label className="block uppercase tracking-wider text-ink-soft mb-1 font-medium">
                  Tên sản phẩm muốn nhờ mua <span className="text-vermilion">*</span>
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Ví dụ: Nước hoa khô Shiro, Bánh Tokyo Banana..."
                  className="w-full bg-paper border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-ink-soft mb-1 font-medium">
                  Link web Nhật (Amazon JP, Rakuten, Mercari, web hãng...)
                </label>
                <input
                  type="url"
                  value={customLink}
                  onChange={(e) => setCustomLink(e.target.value)}
                  placeholder="https://... (không bắt buộc)"
                  className="w-full bg-paper border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block uppercase tracking-wider text-ink-soft mb-1 font-medium">
                    Số lượng
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={customQty}
                    onChange={(e) =>
                      setCustomQty(Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="w-full bg-paper border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>

                <div>
                  <label className="block uppercase tracking-wider text-ink-soft mb-1 font-medium">
                    Giá ước tính (₫) — để 0 nếu cần báo giá
                  </label>
                  <input
                    type="text"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    placeholder="0 ₫ (shop sẽ báo giá)"
                    className="w-full bg-paper border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-ink-soft mb-1 font-medium">
                  Ghi chú phân loại (màu sắc, size, vị, yêu cầu...)
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Ví dụ: Lấy màu 02 cam đất, size L, hạn xa..."
                  className="w-full bg-paper border border-stone-300 px-3 py-2 text-xs text-ink focus:outline-none focus:border-ink"
                />
              </div>

              <button
                type="button"
                onClick={handleAddCustomItem}
                className="w-full py-2.5 bg-ink text-paper font-semibold uppercase tracking-wider hover:bg-vermilion transition-colors text-xs"
              >
                + Thêm món order riêng này vào đơn
              </button>
            </div>
          )}
        </div>

        {/* Danh sách các sản phẩm đã thêm */}
        <div className="divide-y divide-stone-200 border border-stone-200 bg-paper-warm">
          {items.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-mute space-y-1">
              <p className="font-medium text-ink">Chưa có sản phẩm nào trong đơn.</p>
              <p>Hãy chọn món từ danh mục hoặc tự điền sản phẩm bạn muốn nhờ order phía trên.</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product_id} className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-medium text-ink leading-snug">
                      {item.name}
                    </p>
                    {item.is_custom && (
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-vermilion/10 text-vermilion border border-vermilion/30 font-semibold">
                        Order riêng
                      </span>
                    )}
                  </div>

                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-ink-mute hover:text-vermilion underline block truncate max-w-xs"
                    >
                      {item.link}
                    </a>
                  )}

                  {item.note && (
                    <p className="text-xs text-ink-mute italic">
                      Lưu ý: {item.note}
                    </p>
                  )}

                  <p className="text-xs text-ink-mute font-serif-jp">
                    {item.price_vnd > 0 ? (
                      formatVND(item.price_vnd)
                    ) : (
                      <span className="text-vermilion font-sans font-medium">
                        Shop sẽ liên hệ báo giá
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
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

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.product_id)}
                    className="text-[11px] text-stone-500 hover:text-rose-600 transition-colors"
                  >
                    Xoá món
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tổng tiền và Gửi đơn */}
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

          {hasZeroPriceItems && (
            <div className="p-3 bg-paper-warm border-l-2 border-vermilion text-ink text-xs space-y-1">
              <p className="font-semibold text-vermilion">Có sản phẩm chờ báo giá</p>
              <p className="leading-relaxed text-ink-soft">
                Đơn hàng có món tự điền chưa có giá. Shop sẽ kiểm tra giá tại Nhật và nhắn tin báo giá cụ thể cho bạn qua Zalo trước khi xác nhận tiền cọc.
              </p>
            </div>
          )}

          <div className="h-[1px] bg-stone-200 my-2" />
          <div className="flex justify-between text-base font-semibold text-ink">
            <span>Tổng thanh toán:</span>
            <span className="text-vermilion font-serif-jp text-lg">
              {formatVND(total)}
            </span>
          </div>
          <p className="text-[11px] text-ink-mute">
            * Mức cọc yêu cầu tối thiểu {depositPercent}%:{' '}
            <strong>{formatVND(Math.round(total * (depositPercent / 100)))}</strong>
          </p>

          <button
            type="submit"
            disabled={isSubmitting || items.length === 0}
            className="w-full mt-4 py-4 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Đang gửi thông tin...' : 'Gửi đơn đặt hàng →'}
          </button>
        </div>
      </div>
    </form>
  );
}
