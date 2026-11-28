import React from 'react';
import Link from 'next/link';
import { formatVND, formatDate } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/constants';

export default async function AdminDashboardPage() {
  // Mock dữ liệu hiển thị tức thời cho dashboard
  const stats = {
    openBatches: 2,
    newOrders: 5,
    unreadChats: 3,
    ordersToday: 8,
  };

  const recentOrders = [
    {
      id: '1',
      code: 'DH2026-0008',
      customer_name: 'Nguyễn Phương Linh',
      phone: '0901234567',
      total: 4280000,
      deposit: 2000000,
      status: 'new',
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      code: 'DH2026-0007',
      customer_name: 'Trần Minh Quân',
      phone: '0988776655',
      total: 920000,
      deposit: 500000,
      status: 'deposited',
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: '3',
      code: 'DH2026-0006',
      customer_name: 'Lê Thuỳ Dung',
      phone: '0912345678',
      total: 1540000,
      deposit: 1540000,
      status: 'ordered',
      created_at: new Date(Date.now() - 7200000).toISOString(),
    },
  ];

  return (
    <div className="space-y-10">
      {/* Page Title */}
      <div>
        <span className="label-caps text-ink-mute">01 — DASHBOARD</span>
        <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
          Tổng Quan Hoạt Động
        </h1>
      </div>

      {/* 4 Stats Cards phong cách Nhật tối giản */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-paper border border-stone-200">
          <p className="label-caps text-ink-mute">ĐỢT GOM ĐANG MỞ</p>
          <p className="font-serif-jp text-4xl font-semibold text-ink mt-3">
            {stats.openBatches}
          </p>
          <span className="text-[11px] text-ink-mute mt-1 block">Tokyo & Kyoto</span>
        </div>

        <div className="p-6 bg-paper border border-stone-200">
          <p className="label-caps text-ink-mute">ĐƠN MỚI CHỜ DUYỆT</p>
          <p className="font-serif-jp text-4xl font-semibold text-vermilion mt-3">
            {stats.newOrders}
          </p>
          <span className="text-[11px] text-ink-mute mt-1 block">Cần liên hệ Zalo xác nhận</span>
        </div>

        <div className="p-6 bg-paper border border-stone-200">
          <p className="label-caps text-ink-mute">HỘP THƯ CHƯA ĐỌC</p>
          <p className="font-serif-jp text-4xl font-semibold text-ink mt-3">
            {stats.unreadChats}
          </p>
          <span className="text-[11px] text-ink-mute mt-1 block">Tin nhắn từ khách vãng lai</span>
        </div>

        <div className="p-6 bg-paper border border-stone-200">
          <p className="label-caps text-ink-mute">ĐƠN HÔM NAY</p>
          <p className="font-serif-jp text-4xl font-semibold text-ink mt-3">
            {stats.ordersToday}
          </p>
          <span className="text-[11px] text-ink-mute mt-1 block">Web + Zalo thủ công</span>
        </div>
      </div>

      {/* Đơn hàng mới nhất cần xử lý */}
      <div className="bg-paper border border-stone-200 p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-jp text-xl text-ink font-medium">
            Đơn Hàng Gần Đây Cần Xử Lý
          </h2>
          <Link
            href="/admin/don-hang"
            className="text-xs uppercase tracking-widest text-ink hover:text-vermilion"
          >
            Xem tất cả đơn →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-ink-mute uppercase tracking-wider">
                <th className="py-3 px-4">Mã đơn</th>
                <th className="py-3 px-4">Khách hàng</th>
                <th className="py-3 px-4">SĐT</th>
                <th className="py-3 px-4">Tổng tiền</th>
                <th className="py-3 px-4">Đã cọc</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Thời gian</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recentOrders.map((order) => {
                const statusMeta =
                  ORDER_STATUS_LABELS[order.status] || {
                    label: order.status,
                    color: 'bg-stone-100 text-stone-800',
                  };

                return (
                  <tr key={order.id} className="hover:bg-paper-warm/50">
                    <td className="py-3 px-4 font-mono font-medium text-ink">
                      {order.code}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink">
                      {order.customer_name}
                    </td>
                    <td className="py-3 px-4 text-ink-soft">{order.phone}</td>
                    <td className="py-3 px-4 font-serif-jp font-semibold text-ink">
                      {formatVND(order.total)}
                    </td>
                    <td className="py-3 px-4 font-serif-jp text-ink-soft">
                      {formatVND(order.deposit)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-medium ${statusMeta.color}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-ink-mute">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/don-hang/${order.id}`}
                        className="text-xs text-ink hover:underline font-medium"
                      >
                        Chi tiết
                      </Link>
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
