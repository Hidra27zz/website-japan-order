'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { formatVND, formatDate } from '@/lib/utils';
import {
  updateCustomerProfileAction,
  updateCustomerPasswordAction,
  customerSignOutAction,
} from '@/lib/actions/auth';
import { useToast } from '@/components/ui/ToastProvider';
import type { CustomerSession } from '@/lib/auth/session';
import type { Order, OrderStatus } from '@/types';

interface Props {
  session: CustomerSession;
  orders: Order[];
}

// Tuân thủ Japanese Minimalism: KHÔNG badge nền màu rực rỡ, CHỈ dùng dấu chấm đơn sắc + text tinh tế
// Điểm nhấn duy nhất là màu Đỏ son (#C73E1D - vermilion)
const STATUS_MAP: Record<OrderStatus, { label: string; dotClass: string; textClass: string }> = {
  new: { label: 'Mới tạo', dotClass: 'bg-stone-400', textClass: 'text-stone-500' },
  confirmed: { label: 'Đã xác nhận', dotClass: 'bg-ink', textClass: 'text-ink' },
  deposited: { label: 'Đã cọc tiền', dotClass: 'bg-ink', textClass: 'text-ink' },
  ordered: { label: 'Đang mua tại Nhật', dotClass: 'bg-vermilion', textClass: 'text-vermilion' },
  shipping: { label: 'Đang bay air về VN', dotClass: 'bg-vermilion', textClass: 'text-vermilion' },
  arrived: { label: 'Đã về kho VN', dotClass: 'bg-ink', textClass: 'text-ink' },
  done: { label: 'Đã hoàn thành', dotClass: 'bg-ink', textClass: 'text-ink' },
  cancelled: { label: 'Đã huỷ', dotClass: 'bg-stone-300', textClass: 'text-stone-400 line-through' },
};

export function CustomerProfileManager({ session, orders }: Props) {
  const { showToast, setPendingToast } = useToast();
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'password'>('orders');
  const [isPending, startTransition] = useTransition();
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
        const msg = 'Đã cập nhật thông tin hồ sơ nhận hàng.';
        setProfileMsg({ type: 'success', text: msg });
        showToast(msg, 'success');
      } else {
        const msg = res.error || 'Có lỗi xảy ra khi cập nhật.';
        setProfileMsg({ type: 'error', text: msg });
        showToast(msg, 'error');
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
        const msg = 'Đã cập nhật mật khẩu mới thành công.';
        setPwdMsg({ type: 'success', text: msg });
        showToast(msg, 'success');
        form.reset();
      } else {
        const msg = res.error || 'Có lỗi xảy ra khi đổi mật khẩu.';
        setPwdMsg({ type: 'error', text: msg });
        showToast(msg, 'error');
      }
    });
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Header Hồ sơ — Minimalist Typography, không avatar màu / badge / shadow */}
      <div className="border-b border-stone-200 pb-6 sm:pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="space-y-1.5 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ink-mute font-medium">
            Hồ sơ thành viên
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink truncate">
            {session.name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-mute pt-0.5">
            <span>{session.email}</span>
            {session.phone && (
              <>
                <span className="text-stone-300">·</span>
                <span className="tabular-nums">{session.phone}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/dat-hang"
            className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
          >
            Đặt hàng mới
          </Link>
          <form
            action={async () => {
              setPendingToast('Đã đăng xuất tài khoản.', 'info');
              await customerSignOutAction();
            }}
          >
            <button
              type="submit"
              className="px-4 py-2.5 border border-stone-300 text-ink text-xs uppercase tracking-widest font-medium hover:border-ink transition-colors"
            >
              Đăng xuất
            </button>
          </form>
        </div>
      </div>

      {/* Tabs Switcher — Không icon emoji, dùng đường kẻ chân tinh tế */}
      <div className="flex border-b border-stone-200 overflow-x-auto gap-6 sm:gap-8">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-3.5 text-xs sm:text-sm tracking-wide border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-vermilion text-ink font-semibold'
              : 'border-transparent text-ink-mute hover:text-ink font-normal'
          }`}
        >
          Đơn hàng của tôi ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`pb-3.5 text-xs sm:text-sm tracking-wide border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-vermilion text-ink font-semibold'
              : 'border-transparent text-ink-mute hover:text-ink font-normal'
          }`}
        >
          Hồ sơ nhận hàng
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('password')}
          className={`pb-3.5 text-xs sm:text-sm tracking-wide border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'password'
              ? 'border-vermilion text-ink font-semibold'
              : 'border-transparent text-ink-mute hover:text-ink font-normal'
          }`}
        >
          Đổi mật khẩu
        </button>
      </div>

      {/* TAB 1: ĐƠN HÀNG CỦA TÔI */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          {orders.length === 0 ? (
            <div className="bg-paper border border-stone-200 p-10 sm:p-16 text-center space-y-4">
              <div className="flex items-center justify-center gap-3 text-ink-mute">
                <div className="h-[1px] w-8 bg-stone-300" />
                <span className="text-xs uppercase tracking-[0.25em]">00</span>
                <div className="h-[1px] w-8 bg-stone-300" />
              </div>
              <p className="font-semibold text-base text-ink">Bạn chưa có đơn hàng nào</p>
              <p className="text-xs text-ink-mute max-w-sm mx-auto leading-relaxed">
                Khám phá các sản phẩm nội địa Nhật Bản tuyển chọn hoặc gửi link món hàng bạn muốn nhờ mua hộ.
              </p>
              <div className="pt-2">
                <Link
                  href="/dat-hang"
                  className="inline-block px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
                >
                  Tạo đơn hàng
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
                  className="bg-paper border border-stone-200 p-5 sm:p-7 space-y-5 transition-colors hover:border-stone-400"
                >
                  {/* Card Header: Mã đơn & Trạng thái dạng dot đơn sắc */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-serif-jp font-semibold text-base sm:text-lg tracking-tight text-ink tabular-nums">
                        {order.code}
                      </span>
                      <span className="text-xs text-ink-mute">
                        {formatDate(order.created_at)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass}`} />
                      <span className={`text-xs uppercase tracking-wider font-medium ${statusCfg.textClass}`}>
                        {statusCfg.label}
                      </span>
                    </div>
                  </div>

                  {/* Danh sách sản phẩm trong đơn */}
                  <div className="space-y-2.5">
                    {order.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-baseline justify-between gap-4 text-xs sm:text-sm py-1"
                      >
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-ink">{item.name}</span>
                          <span className="text-ink-mute ml-2 tabular-nums">× {item.qty}</span>
                          {item.is_custom && (
                            <span className="ml-2 inline-block px-2 py-0.5 border border-stone-200 text-ink-mute text-[10px] uppercase tracking-wider">
                              Theo link riêng
                            </span>
                          )}
                        </div>
                        <span className="font-serif-jp text-ink tabular-nums shrink-0">
                          {item.price_vnd > 0 ? formatVND(item.price_vnd * item.qty) : 'Chờ báo giá'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Tổng kết & Tra cứu lộ trình */}
                  <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-4 sm:gap-8 text-xs">
                      <div>
                        <span className="text-ink-mute block mb-0.5">Tổng cộng</span>
                        <span className="font-serif-jp font-semibold text-ink text-sm tabular-nums">
                          {formatVND(order.total)}
                        </span>
                      </div>
                      <div>
                        <span className="text-ink-mute block mb-0.5">Đã cọc</span>
                        <span className="font-serif-jp font-medium text-ink text-sm tabular-nums">
                          {formatVND(order.deposit)}
                        </span>
                      </div>
                      <div>
                        <span className="text-ink-mute block mb-0.5">Còn lại</span>
                        <span className="font-serif-jp font-semibold text-vermilion text-sm tabular-nums">
                          {formatVND(remaining)}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/tra-cuu-don?code=${order.code}`}
                      className="text-center sm:text-left px-4 py-2 border border-stone-300 text-xs uppercase tracking-widest font-medium text-ink hover:border-vermilion hover:text-vermilion transition-colors shrink-0"
                    >
                      Theo dõi đơn →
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
          className="bg-paper border border-stone-200 p-5 sm:p-8 space-y-6 max-w-2xl"
        >
          <div className="border-b border-stone-100 pb-4">
            <h2 className="text-base sm:text-lg font-semibold text-ink">Thông tin nhận hàng mặc định</h2>
            <p className="text-xs text-ink-mute mt-1">
              Thông tin này được tự động điền khi bạn tạo yêu cầu order mới.
            </p>
          </div>

          {profileMsg && (
            <div
              className={`p-3.5 text-xs border-l-2 ${
                profileMsg.type === 'success'
                  ? 'border-ink bg-paper-warm text-ink'
                  : 'border-vermilion bg-vermilion-bg/40 text-vermilion'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-ink-mute mb-1.5">
                Email đăng nhập
              </label>
              <input
                type="email"
                disabled
                value={session.email}
                className="w-full px-3.5 py-2.5 bg-paper-warm border border-stone-200 text-sm text-ink-mute cursor-not-allowed outline-hidden"
              />
              <span className="text-[11px] text-ink-mute mt-1 block">
                Email gắn với tài khoản và không thể thay đổi.
              </span>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-ink-mute mb-1.5">
                Họ và tên
              </label>
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Ví dụ: Nguyễn Văn A"
                className="w-full px-3.5 py-2.5 bg-paper border border-stone-300 text-sm text-ink focus:border-ink outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-ink-mute mb-1.5">
                Số điện thoại liên hệ & Zalo
              </label>
              <input
                type="tel"
                name="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="Ví dụ: 0901234567"
                className="w-full px-3.5 py-2.5 bg-paper border border-stone-300 text-sm text-ink focus:border-ink outline-hidden tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-ink-mute mb-1.5">
                Địa chỉ giao hàng mặc định
              </label>
              <textarea
                name="address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                className="w-full px-3.5 py-2.5 bg-paper border border-stone-300 text-sm text-ink focus:border-ink outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: ĐỔI MẬT KHẨU */}
      {activeTab === 'password' && (
        <form
          onSubmit={handleUpdatePassword}
          className="bg-paper border border-stone-200 p-5 sm:p-8 space-y-6 max-w-xl"
        >
          <div className="border-b border-stone-100 pb-4">
            <h2 className="text-base sm:text-lg font-semibold text-ink">Bảo mật & Đổi mật khẩu</h2>
            <p className="text-xs text-ink-mute mt-1">
              Đặt mật khẩu mới tối thiểu 6 ký tự để bảo vệ tài khoản của bạn.
            </p>
          </div>

          {pwdMsg && (
            <div
              className={`p-3.5 text-xs border-l-2 ${
                pwdMsg.type === 'success'
                  ? 'border-ink bg-paper-warm text-ink'
                  : 'border-vermilion bg-vermilion-bg/40 text-vermilion'
              }`}
            >
              {pwdMsg.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-ink-mute mb-1.5">
                Mật khẩu mới (tối thiểu 6 ký tự)
              </label>
              <input
                type="password"
                name="new_password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-paper border border-stone-300 text-sm text-ink focus:border-ink outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium text-ink-mute mb-1.5">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                name="confirm_password"
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-paper border border-stone-300 text-sm text-ink focus:border-ink outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
