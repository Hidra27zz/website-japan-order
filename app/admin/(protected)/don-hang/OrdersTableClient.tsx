'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatVND, formatDate } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { updateOrderStatusAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';
import type { Order, OrderStatus } from '@/types';

export function OrdersTableClient({ initialOrders }: { initialOrders: Order[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('all');
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const filteredOrders =
    activeTab === 'all'
      ? orders
      : orders.filter((o) => o.status === activeTab);

  const handleQuickStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const prevOrders = orders;
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    const res = await updateOrderStatusAction(orderId, newStatus);
    if (res.ok) {
      showToast('Đã cập nhật trạng thái đơn hàng.', 'success');
      router.refresh();
    } else {
      setOrders(prevOrders);
      showToast(res.error || 'Không thể cập nhật đơn hàng.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="label-caps text-ink-mute">ORDER FULFILLMENT</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Quản Lý Đơn Hàng ({orders.length})
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-stone-200 text-xs">
        {[
          { key: 'all', label: 'Tất cả' },
          { key: 'new', label: 'Mới nhận' },
          { key: 'confirmed', label: 'Đã xác nhận' },
          { key: 'deposited', label: 'Đã cọc' },
          { key: 'ordered', label: 'Đã mua tại Nhật' },
          { key: 'shipping', label: 'Đang bay' },
          { key: 'arrived', label: 'Đã về kho' },
          { key: 'done', label: 'Hoàn tất' },
          { key: 'cancelled', label: 'Đã huỷ' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 uppercase tracking-wider font-medium whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-ink text-paper'
                : 'text-ink-mute hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-paper border border-stone-200 overflow-hidden">
        {filteredOrders.length === 0 ? (
          <p className="text-xs text-ink-mute py-10 text-center">
            Không có đơn hàng nào trong mục này.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-paper-warm/50 text-ink-mute uppercase tracking-wider">
                  <th className="py-3 px-4">Mã đơn</th>
                  <th className="py-3 px-4">Khách hàng</th>
                  <th className="py-3 px-4">Sản phẩm</th>
                  <th className="py-3 px-4">Tổng tiền</th>
                  <th className="py-3 px-4">Đã cọc</th>
                  <th className="py-3 px-4">Ngày tạo</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Cập nhật nhanh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.map((order) => {
                  const statusMeta =
                    ORDER_STATUS_LABELS[order.status] || {
                      label: order.status,
                      color: 'bg-stone-100 text-stone-800',
                    };

                  return (
                    <tr key={order.id} className="hover:bg-paper-warm/40">
                      <td className="py-3 px-4 font-mono font-medium text-ink">
                        <Link
                          href={`/admin/don-hang/${order.id}`}
                          className="hover:text-vermilion hover:underline"
                        >
                          {order.code}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-ink">{order.customer_name}</p>
                        <p className="text-ink-mute text-[11px]">{order.customer_phone || '—'}</p>
                      </td>
                      <td className="py-3 px-4 max-w-[220px]">
                        {(order.items || []).map((it, idx) => (
                          <p key={idx} className="truncate text-ink-soft">
                            • {it.qty}x {it.name}
                          </p>
                        ))}
                      </td>
                      <td className="py-3 px-4 font-serif-jp font-semibold text-ink">
                        {formatVND(order.total)}
                      </td>
                      <td className="py-3 px-4 font-serif-jp text-vermilion font-medium">
                        {formatVND(order.deposit)}
                      </td>
                      <td className="py-3 px-4 text-ink-mute">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-medium ${statusMeta.color}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleQuickStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="bg-paper-warm border border-stone-300 px-2 py-1 text-xs text-ink focus:outline-none focus:border-ink"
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
