'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatVND, formatDate } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { updateOrderStatusAction } from '@/lib/actions/admin';

export default function AdminOrdersPage() {
  const [activeTab, setActiveTab] = useState('all');

  // Danh sách đơn hàng mẫu đầy đủ trạng thái
  const [orders, setOrders] = useState([
    {
      id: '1',
      code: 'DH2026-0008',
      customer_name: 'Nguyễn Phương Linh',
      phone: '0901234567',
      items: [
        { name: 'Nước thần SK-II 230ml', qty: 1, price_vnd: 4250000 },
      ],
      total: 4280000,
      deposit: 0,
      status: 'new',
      source: 'web',
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      code: 'DH2026-0007',
      customer_name: 'Trần Minh Quân',
      phone: '0988776655',
      items: [
        { name: 'Matcha Marukyu Aoarashi', qty: 2, price_vnd: 460000 },
      ],
      total: 950000,
      deposit: 500000,
      status: 'deposited',
      source: 'zalo',
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: '3',
      code: 'DH2026-0006',
      customer_name: 'Lê Thuỳ Dung',
      phone: '0912345678',
      items: [
        { name: 'Ấm Hario Buono Kettle', qty: 1, price_vnd: 790000 },
        { name: 'Kem chống nắng Anessa', qty: 1, price_vnd: 540000 },
      ],
      total: 1360000,
      deposit: 1360000,
      status: 'ordered',
      source: 'web',
      created_at: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: '4',
      code: 'DH2026-0005',
      customer_name: 'Phạm Hoàng Nam',
      phone: '0933445566',
      items: [
        { name: 'Bình giữ nhiệt Tiger Sahara', qty: 1, price_vnd: 720000 },
      ],
      total: 750000,
      deposit: 750000,
      status: 'done',
      source: 'facebook',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ]);

  const filteredOrders =
    activeTab === 'all'
      ? orders
      : orders.filter((o) => o.status === activeTab);

  const handleQuickStatusChange = async (orderId: string, newStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    await updateOrderStatusAction(orderId, newStatus);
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

        {/* Nút tạo đơn thủ công */}
        <button
          onClick={() => alert('Mở cửa sổ nhập đơn nhanh cho khách Zalo/Facebook.')}
          className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
        >
          + Tạo đơn thủ công (Zalo/FB)
        </button>
      </div>

      {/* Tabs trạng thái */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-stone-200 text-xs">
        {[
          { key: 'all', label: 'Tất cả' },
          { key: 'new', label: 'Mới nhận' },
          { key: 'deposited', label: 'Đã cọc' },
          { key: 'ordered', label: 'Đã mua tại Nhật' },
          { key: 'done', label: 'Hoàn tất' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 uppercase tracking-wider font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-ink text-paper'
                : 'text-ink-mute hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bảng đơn hàng */}
      <div className="bg-paper border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-paper-warm/50 text-ink-mute uppercase tracking-wider">
                <th className="py-3 px-4">Mã đơn</th>
                <th className="py-3 px-4">Khách hàng</th>
                <th className="py-3 px-4">Sản phẩm</th>
                <th className="py-3 px-4">Tổng tiền</th>
                <th className="py-3 px-4">Đã cọc</th>
                <th className="py-3 px-4">Kênh</th>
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
                      {order.code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-ink">{order.customer_name}</p>
                      <p className="text-ink-mute text-[11px]">{order.phone}</p>
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      {order.items.map((it, idx) => (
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
                    <td className="py-3 px-4 uppercase text-[10px] tracking-wider text-ink-mute">
                      {order.source}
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
                          handleQuickStatusChange(order.id, e.target.value)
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
      </div>
    </div>
  );
}
