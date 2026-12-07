'use client';

import React, { useState } from 'react';
import { SectionHeading } from '@/components/public/SectionHeading';
import { lookupOrderAction } from '@/lib/actions/orders';
import { formatVND, formatDate } from '@/lib/utils';

interface OrderTrackingResult {
  id: string;
  code: string;
  customer_name: string;
  customer_phone: string;
  items: {
    name: string;
    qty: number;
    price_vnd: number;
    is_custom?: boolean;
    link?: string;
    note?: string;
  }[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  deposit: number;
  status: string;
  created_at: string;
  tracking_code?: string | null;
  carrier?: string | null;
}

const STATUS_DOT_MAP: Record<string, { label: string; dotClass: string; textClass: string }> = {
  new: { label: 'Mới nhận', dotClass: 'bg-stone-400', textClass: 'text-stone-500' },
  confirmed: { label: 'Đã xác nhận', dotClass: 'bg-ink', textClass: 'text-ink' },
  deposited: { label: 'Đã cọc', dotClass: 'bg-ink', textClass: 'text-ink' },
  ordered: { label: 'Đã mua tại Nhật', dotClass: 'bg-vermilion', textClass: 'text-vermilion' },
  shipping: { label: 'Đang bay về VN', dotClass: 'bg-vermilion', textClass: 'text-vermilion' },
  arrived: { label: 'Đã về kho', dotClass: 'bg-ink', textClass: 'text-ink' },
  done: { label: 'Hoàn tất', dotClass: 'bg-ink', textClass: 'text-ink' },
  cancelled: { label: 'Đã huỷ', dotClass: 'bg-stone-300', textClass: 'text-stone-400 line-through' },
};

export default function OrderTrackingPage() {
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [order, setOrder] = useState<OrderTrackingResult | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setOrder(null);

    try {
      const res = await lookupOrderAction(code, phone);
      if (res.ok && res.order) {
        setOrder(res.order as OrderTrackingResult);
      } else {
        setErrorMsg(res.error || 'Không tìm thấy đơn hàng tương ứng.');
      }
    } catch {
      setErrorMsg('Không thể tra cứu lúc này. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const statusMeta = order
    ? STATUS_DOT_MAP[order.status] || {
        label: order.status,
        dotClass: 'bg-stone-400',
        textClass: 'text-stone-500',
      }
    : null;

  return (
    <div className="max-w-[900px] mx-auto px-5 sm:px-6 md:px-10 py-10 md:py-16">
      <SectionHeading
        number="02"
        label="ORDER TRACKING"
        title="Tra Cứu Tiến Độ Đơn Hàng"
        subtitle="Nhập mã đơn hàng và số điện thoại đặt hàng của bạn để kiểm tra tiến độ mua hàng tại Nhật và vận chuyển về Việt Nam."
      />

      {/* Form tra cứu */}
      <div className="bg-paper border border-stone-200 p-5 sm:p-8 mb-10">
        <form onSubmit={handleLookup} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Mã đơn hàng *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ví dụ: DH2026-0001"
                className="w-full bg-paper-warm border border-stone-300 px-4 py-2.5 text-sm font-mono text-ink uppercase focus:outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Số điện thoại người đặt *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0901234567"
                className="w-full bg-paper-warm border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 border-l-2 border-vermilion bg-vermilion-bg/40 text-vermilion text-xs">
              {errorMsg}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
            >
              {isLoading ? 'Đang kiểm tra...' : 'Tra cứu trạng thái →'}
            </button>
          </div>
        </form>
      </div>

      {/* Kết quả tra cứu */}
      {order && statusMeta && (
        <div className="bg-paper-warm border border-stone-200 p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-300">
            <div>
              <span className="text-[11px] text-ink-mute uppercase tracking-widest">
                KẾT QUẢ ĐƠN HÀNG
              </span>
              <h3 className="font-serif-jp text-2xl font-semibold text-ink tabular-nums">
                {order.code}
              </h3>
            </div>
            <div className="text-left sm:text-right space-y-1">
              <div className="flex items-center sm:justify-end gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                <span className={`text-xs uppercase tracking-widest font-medium ${statusMeta.textClass}`}>
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-[11px] text-ink-mute">
                Ngày đặt: {formatDate(order.created_at)}
              </p>
            </div>
          </div>

          {/* Timeline trạng thái đơn */}
          <div className="py-2">
            <p className="label-caps text-ink mb-4">LỘ TRÌNH ĐƠN HÀNG</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className={`p-3 border ${['new', 'confirmed', 'deposited', 'ordered', 'shipping', 'arrived', 'done'].includes(order.status) ? 'border-ink bg-paper font-semibold text-ink' : 'border-stone-200 text-ink-mute'}`}>
                1. Đã tiếp nhận
              </div>
              <div className={`p-3 border ${['deposited', 'ordered', 'shipping', 'arrived', 'done'].includes(order.status) ? 'border-ink bg-paper font-semibold text-ink' : 'border-stone-200 text-ink-mute'}`}>
                2. Đã nhận cọc
              </div>
              <div className={`p-3 border ${['ordered', 'shipping', 'arrived', 'done'].includes(order.status) ? 'border-ink bg-paper font-semibold text-ink' : 'border-stone-200 text-ink-mute'}`}>
                3. Đã mua tại Nhật
              </div>
              <div className={`p-3 border ${['shipping', 'arrived', 'done'].includes(order.status) ? 'border-ink bg-paper font-semibold text-ink' : 'border-stone-200 text-ink-mute'}`}>
                4. Bay về VN & Giao
              </div>
            </div>
          </div>

          {/* Chi tiết món đồ */}
          <div className="space-y-3 pt-2">
            <p className="label-caps text-ink">DANH SÁCH MÓN ĐẶT</p>
            <div className="divide-y divide-stone-200 bg-paper border border-stone-200">
              {order.items?.map((it, idx) => (
                <div key={idx} className="p-3.5 flex justify-between items-start text-xs gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>
                        <strong>{it.qty}×</strong> {it.name}
                      </span>
                      {it.is_custom && (
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-stone-200 text-ink-mute">
                          Theo link riêng
                        </span>
                      )}
                    </div>
                    {it.link && (
                      <a
                        href={it.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-ink-mute hover:text-vermilion underline block truncate max-w-xs"
                      >
                        Link tham khảo ↗
                      </a>
                    )}
                    {it.note && (
                      <p className="text-[11px] text-ink-mute italic">
                        Lưu ý: {it.note}
                      </p>
                    )}
                  </div>
                  <span className="font-serif-jp whitespace-nowrap tabular-nums">
                    {it.price_vnd > 0 ? (
                      formatVND(it.price_vnd * it.qty)
                    ) : (
                      <span className="text-vermilion font-sans font-medium">
                        Shop báo giá sau
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Chi tiết tài chính */}
          <div className="bg-paper p-4 border border-stone-200 text-xs space-y-2">
            <div className="flex justify-between text-ink-soft">
              <span>Tổng tiền hàng:</span>
              <span className="font-serif-jp font-medium tabular-nums">{formatVND(order.total)}</span>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Đã thanh toán / cọc:</span>
              <span className="font-serif-jp font-medium text-ink tabular-nums">{formatVND(order.deposit)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-ink pt-2 border-t border-stone-200">
              <span>Còn lại cần thanh toán khi nhận hàng:</span>
              <span className="font-serif-jp text-vermilion tabular-nums">
                {formatVND(Math.max(0, order.total - order.deposit))}
              </span>
            </div>
          </div>

          {order.tracking_code && (
            <div className="p-4 bg-paper border border-stone-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-ink-mute uppercase tracking-widest text-[10px]">
                  VẬN CHUYỂN NỘI ĐỊA ({order.carrier || 'Bưu cục'}):
                </span>
                <p className="font-mono text-sm font-bold text-ink">{order.tracking_code}</p>
              </div>
              <span className="text-xs text-ink-mute">Đang trên đường giao tới bạn</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
