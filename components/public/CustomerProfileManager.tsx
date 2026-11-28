'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { formatVND, formatDate } from '@/lib/utils';
import {
  updateCustomerProfileAction,
  updateCustomerPasswordAction,
  customerSignOutAction,
} from '@/lib/actions/auth';
import type { CustomerSession } from '@/lib/auth/session';
import type { Order, OrderStatus } from '@/types';

interface Props {
  session: CustomerSession;
  orders: Order[];
}

const STATUS_MAP: Record<OrderStatus, { label: string; color: string }> = {
  new: { label: 'Mới tạo', color: 'bg-stone-100 text-stone-700' },
  confirmed: { label: 'Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
  deposited: { label: 'Đã cọc tiền', color: 'bg-amber-100 text-amber-800' },
  ordered: { label: 'Đang mua tại Nhật', color: 'bg-purple-100 text-purple-800' },
  shipping: { label: 'Đang bay air về VN', color: 'bg-cyan-100 text-cyan-800' },
  arrived: { label: 'Đã về kho VN', color: 'bg-emerald-100 text-emerald-800' },
  done: { label: 'Đã hoàn thành', color: 'bg-emerald-600 text-white' },
  cancelled: { label: 'Đã huỷ', color: 'bg-rose-100 text-rose-800' },
};

export function CustomerProfileManager({ session, orders }: Props) {
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'password'>('orders');
  const [isPending, startTransition] = useTransition();
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states
  const [name, setName] = useState(session.name || '');
  const [phone, setPhone] = useState(session.phone || '');
  const [address, setAddress] = useState(session.address || '');

  const handleUpdateProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileMsg(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateCustomerProfileAction(formData);
      if (res.ok) {
        setProfileMsg({ type: 'success', text: 'Cập nhật thông tin hồ sơ thành công!' });
      } else {
        setProfileMsg({ type: 'error', text: res.error || 'Có lỗi xảy ra khi cập nhật.' });
      }
    });
  };

  const handleUpdatePassword = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPwdMsg(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const res = await updateCustomerPasswordAction(formData);
      if (res.ok) {
        setPwdMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
        form.reset();
      } else {
        setPwdMsg({ type: 'error', text: res.error || 'Có lỗi xảy ra khi đổi mật khẩu.' });
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* User Header Profile Card */}
      <div className="bg-white border border-stone-200 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-vermilion-bg text-vermilion flex items-center justify-center text-xl font-bold border border-vermilion/20">
            {session.name ? session.name.charAt(0).toUpperCase() : '👤'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold text-ink">{session.name}</h1>
              <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold uppercase tracking-wider">
                Thành viên
              </span>
            </div>
            <p className="text-xs text-ink-mute mt-0.5">{session.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dat-hang"
            className="px-5 py-2.5 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90 transition-colors shadow-xs"
          >
            + Đặt Hàng Mới
          </Link>
          <form action={customerSignOutAction}>
            <button
              type="submit"
              className="px-4 py-2.5 border border-stone-300 text-ink text-xs uppercase tracking-wider font-medium hover:border-ink hover:text-rose-600 transition-colors"
            >
              Đăng xuất
            </button>
          </form>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-stone-200 overflow-x-auto gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          📦 Đơn Hàng Của Tôi ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`px-5 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          👤 Hồ Sơ Nhận Hàng
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('password')}
          className={`px-5 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-all whitespace-nowrap ${
            activeTab === 'password'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          🔒 Đổi Mật Khẩu
        </button>
      </div>

      {/* TAB 1: ĐƠN HÀNG CỦA TÔI */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-dashed border-stone-300 p-12 text-center space-y-3">
              <span className="text-3xl">📦</span>
              <p className="font-semibold text-base text-ink">Bạn chưa có đơn hàng nào</p>
              <p className="text-xs text-ink-mute max-w-sm mx-auto">
                Khám phá các sản phẩm nội địa Nhật Bản hoặc gửi link món hàng bạn muốn shop mua hộ.
              </p>
              <div className="pt-2">
                <Link
                  href="/dat-hang"
                  className="inline-block px-6 py-2.5 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90"
                >
                  Tạo đơn hàng ngay
                </Link>
              </div>
            </div>
          ) : (
            orders.map((order) => {
              const statusCfg = STATUS_MAP[order.status] || STATUS_MAP.new;
              const remaining = Math.max(0, order.total - order.deposit);

              return (
                <div
                  key={order.id}
                  className="bg-white border border-stone-200 p-6 space-y-4 transition-all hover:border-stone-300 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                    <div>
                      <span className="font-mono font-bold text-sm text-ink">{order.code}</span>
                      <span className="text-xs text-ink-mute ml-3">
                        Ngày đặt: {formatDate(order.created_at)}
                      </span>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded font-semibold ${statusCfg.color}`}
                    >
                      {statusCfg.label}
                    </span>
                  </div>

                  {/* Danh sách món */}
                  <div className="space-y-2">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs py-1"
                      >
                        <div className="flex-1 pr-4 truncate">
                          <span className="font-medium text-ink">{item.name}</span>
                          <span className="text-ink-mute ml-2">x{item.qty}</span>
                          {item.is_custom && (
                            <span className="ml-2 px-1.5 py-0.5 bg-amber-50 text-amber-800 text-[10px] rounded border border-amber-200">
                              Món đặt theo link riêng
                            </span>
                          )}
                        </div>
                        <span className="font-medium text-ink">
                          {item.price_vnd > 0 ? formatVND(item.price_vnd * item.qty) : 'Chờ shop báo giá'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Thanh toán & Hành động */}
                  <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-4 text-xs">
                      <div>
                        <span className="text-ink-mute block">Tổng tiền:</span>
                        <span className="font-bold text-ink text-sm">{formatVND(order.total)}</span>
                      </div>
                      <div>
                        <span className="text-ink-mute block">Đã cọc:</span>
                        <span className="font-semibold text-emerald-700">{formatVND(order.deposit)}</span>
                      </div>
                      <div>
                        <span className="text-ink-mute block">Còn lại:</span>
                        <span className="font-semibold text-vermilion">{formatVND(remaining)}</span>
                      </div>
                    </div>

                    <Link
                      href={`/tra-cuu-don?code=${order.code}`}
                      className="px-4 py-2 border border-stone-300 text-xs uppercase tracking-wider font-semibold text-ink hover:border-vermilion hover:text-vermilion transition-colors"
                    >
                      Xem Tiến Độ Lộ Trình →
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: HỒ SƠ NHẬN HÀNG */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleUpdateProfile}
          className="bg-white border border-stone-200 p-6 md:p-8 space-y-6 shadow-xs max-w-2xl"
        >
          <div>
            <h3 className="text-base font-semibold text-ink">Cập Nhật Thông Tin Cá Nhân</h3>
            <p className="text-xs text-ink-mute mt-1">
              Thông tin này sẽ được tự động điền khi bạn đặt các đợt order tiếp theo.
            </p>
          </div>

          {profileMsg && (
            <div
              className={`p-3 text-xs rounded border ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                Email đăng nhập
              </label>
              <input
                type="email"
                disabled
                value={session.email}
                className="w-full px-3 py-2 bg-stone-100 border border-stone-200 text-sm text-stone-500 cursor-not-allowed outline-hidden"
              />
              <span className="text-[10px] text-ink-mute mt-1 block">
                Email được dùng làm tên đăng nhập và không thể thay đổi.
              </span>
            </div>

            <div>
              <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                Họ và tên
              </label>
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Ví dụ: Nguyễn Văn A"
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                Số điện thoại liên hệ & Zalo
              </label>
              <input
                type="text"
                name="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="Ví dụ: 0901234567"
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                Địa chỉ giao hàng mặc định
              </label>
              <textarea
                name="address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90 disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: ĐỔI MẬT KHẨU */}
      {activeTab === 'password' && (
        <form
          onSubmit={handleUpdatePassword}
          className="bg-white border border-stone-200 p-6 md:p-8 space-y-6 shadow-xs max-w-xl"
        >
          <div>
            <h3 className="text-base font-semibold text-ink">Bảo Mật & Đổi Mật Khẩu</h3>
            <p className="text-xs text-ink-mute mt-1">
              Đặt mật khẩu mới tối thiểu 6 ký tự để bảo vệ tài khoản của bạn.
            </p>
          </div>

          {pwdMsg && (
            <div
              className={`p-3 text-xs rounded border ${
                pwdMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {pwdMsg.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                Mật khẩu mới (tối thiểu 6 ký tự)
              </label>
              <input
                type="password"
                name="new_password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-medium text-ink-mute mb-1">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                name="confirm_password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90 disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Đang đổi mật khẩu...' : 'Cập Nhật Mật Khẩu'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
