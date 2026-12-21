import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrderById } from '@/lib/queries';
import { formatVND, formatDateTime } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { OrderUpdatePanel } from './OrderUpdatePanel';

export const revalidate = 0;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const statusMeta = ORDER_STATUS_LABELS[order.status] || {
    label: order.status,
    color: 'bg-stone-100 text-stone-800',
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">ORDER DETAIL</span>
          <h1 className="font-mono text-3xl font-semibold text-ink mt-1">
            {order.code}
          </h1>
        </div>
        <Link
          href="/admin/don-hang"
          className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ← Quay lại danh sách đơn
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Thông tin khách */}
          <div className="bg-paper border border-stone-200 p-6 space-y-3">
            <h3 className="label-caps text-ink pb-2 border-b border-stone-200">
              Thông Tin Khách Hàng
            </h3>
            <div className="text-sm space-y-1.5">
              <p>
                <span className="text-ink-mute">Họ tên:</span>{' '}
                <strong className="text-ink">{order.customer_name}</strong>
              </p>
              <p>
                <span className="text-ink-mute">SĐT:</span>{' '}
                <span className="font-mono">{order.customer_phone || '—'}</span>
              </p>
              <p>
                <span className="text-ink-mute">Zalo:</span>{' '}
                <span>{order.customer_zalo || '—'}</span>
              </p>
              <p>
                <span className="text-ink-mute">Nguồn đơn:</span>{' '}
                <span className="uppercase text-xs">{order.source}</span>
              </p>
              <p>
                <span className="text-ink-mute">Thời gian tạo:</span>{' '}
                <span>{formatDateTime(order.created_at)}</span>
              </p>
            </div>
          </div>

          {/* Danh sách sản phẩm */}
          <div className="bg-paper border border-stone-200 p-6 space-y-4">
            <h3 className="label-caps text-ink pb-2 border-b border-stone-200">
              Sản Phẩm Đặt Mua
            </h3>
            <div className="divide-y divide-stone-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3 flex justify-between items-start text-sm gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>
                        <strong>{item.qty}x</strong> {item.name}
                      </span>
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
                        className="text-xs text-info hover:underline block font-mono"
                      >
                        Mở link nguồn sản phẩm ↗
                      </a>
                    )}
                    {item.note && (
                      <p className="text-xs text-ink-mute italic">
                        Lưu ý của khách: {item.note}
                      </p>
                    )}
                  </div>
                  <span className="font-serif-jp font-medium whitespace-nowrap">
                    {item.price_vnd > 0 ? (
                      formatVND(item.price_vnd * item.qty)
                    ) : (
                      <span className="text-vermilion font-sans text-xs font-semibold">
                        Chờ báo giá
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cột phải: Tổng hợp & Trạng thái */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-paper border border-stone-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="label-caps text-ink-mute">Trạng thái</span>
              <span className={`px-2.5 py-1 text-xs font-medium ${statusMeta.color}`}>
                {statusMeta.label}
              </span>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-stone-200">
              <div className="flex justify-between">
                <span className="text-ink-mute">Tạm tính:</span>
                <span>{formatVND(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-mute">Phí ship:</span>
                <span>{formatVND(order.shipping_fee)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold pt-2 border-t border-stone-200">
                <span>Tổng cộng:</span>
                <span className="font-serif-jp text-ink">{formatVND(order.total)}</span>
              </div>
              <div className="flex justify-between text-success font-medium">
                <span>Đã cọc:</span>
                <span>{formatVND(order.deposit)}</span>
              </div>
              <div className="flex justify-between text-vermilion font-semibold">
                <span>Còn lại:</span>
                <span>{formatVND(Math.max(0, order.total - order.deposit))}</span>
              </div>
            </div>

            {order.admin_note && (
              <div className="pt-3 border-t border-stone-200 text-xs">
                <p className="text-ink-mute uppercase tracking-wider mb-1">Ghi chú nội bộ</p>
                <p className="text-ink-soft bg-paper-warm p-3 border border-stone-200">
                  {order.admin_note}
                </p>
              </div>
            )}
          </div>

          <OrderUpdatePanel order={order} />
        </div>
      </div>
    </div>
  );
}
