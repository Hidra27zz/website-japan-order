'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HankoStamp } from '@/components/public/HankoStamp';
import { customerSignInAction, customerSignUpAction } from '@/lib/actions/auth';
import { useToast } from '@/components/ui/ToastProvider';

export function CustomerAuthForm({ redirectTo }: { redirectTo: string }) {
  const { setPendingToast, showToast } = useToast();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res =
        mode === 'login'
          ? await customerSignInAction(email, password)
          : await customerSignUpAction({ name, phone, email, password, address });

      if (res.ok) {
        const msg =
          mode === 'login'
            ? 'Đăng nhập thành công! Đang chuyển hướng...'
            : 'Đăng ký tài khoản thành công! Chào mừng bạn đến với MISE JAPAN.';
        setSuccessMsg(msg);
        setPendingToast(
          mode === 'login' ? 'Đăng nhập tài khoản thành công!' : 'Đăng ký tài khoản thành công!',
          'success'
        );
        // Điều hướng toàn trang để middleware và Header đọc ngay cookie phiên mới, tránh lỗi RSC fetch abort
        setTimeout(() => {
          window.location.assign(redirectTo || '/tai-khoan');
        }, 500);
        return;
      }

      const err = res.error || 'Có lỗi xảy ra, vui lòng thử lại.';
      setErrorMsg(err);
      showToast(err, 'error');
    } catch {
      const err = 'Kết nối không ổn định. Vui lòng thử lại.';
      setErrorMsg(err);
      showToast(err, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-paper border border-stone-200 p-6 sm:p-8 md:p-10 space-y-6">
      {/* Thông báo nếu chuyển hướng từ trang đặt hàng */}
      {redirectTo.includes('/dat-hang') && (
        <div className="p-3.5 bg-paper-warm border-l-2 border-vermilion text-ink text-xs space-y-1">
          <p className="font-semibold">Vui lòng đăng nhập để gửi đơn hàng</p>
          <p className="text-[11px] text-ink-mute leading-relaxed">
            Bạn có thể xem sản phẩm thoải mái. Để gửi đơn và theo dõi tiến độ, vui lòng đăng nhập hoặc tạo tài khoản bên dưới.
          </p>
        </div>
      )}

      <div className="text-center space-y-2">
        <HankoStamp text="THÀNH VIÊN" size="md" />
        <h1 className="font-serif-jp text-2xl font-medium text-ink">
          {mode === 'login' ? 'Đăng Nhập Tài Khoản' : 'Tạo Tài Khoản Mới'}
        </h1>
        <p className="text-xs text-ink-soft font-light">
          Đăng nhập để đặt hàng theo đợt và theo dõi tiến độ đơn hàng của bạn.
        </p>
      </div>

      {/* Tabs Đăng nhập / Đăng ký */}
      <div className="grid grid-cols-2 border border-stone-200 bg-paper-warm">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrorMsg('');
          }}
          className={`py-2.5 text-xs uppercase tracking-widest font-medium transition-colors ${
            mode === 'login' ? 'bg-ink text-paper' : 'text-ink-mute hover:text-ink'
          }`}
        >
          Đăng nhập
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrorMsg('');
          }}
          className={`py-2.5 text-xs uppercase tracking-widest font-medium transition-colors ${
            mode === 'register' ? 'bg-ink text-paper' : 'text-ink-mute hover:text-ink'
          }`}
        >
          Đăng ký
        </button>
      </div>

      {successMsg && (
        <div className="p-3 border-l-2 border-ink bg-paper-warm text-ink text-xs font-medium">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 border-l-2 border-vermilion bg-vermilion-bg/40 text-vermilion text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Họ và tên *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nguyễn Phương Linh"
                className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Số điện thoại / Zalo *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0901234567"
                className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Địa chỉ nhận hàng
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Quận 1, TP. Hồ Chí Minh"
                className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="khachhang@example.com"
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Mật khẩu (tối thiểu 6 ký tự) *
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
        >
          {isLoading
            ? 'Đang xử lý...'
            : mode === 'login'
              ? 'Đăng nhập ngay →'
              : 'Đăng ký & Tiếp tục →'}
        </button>
      </form>

      <div className="pt-4 border-t border-stone-200 text-center">
        <Link
          href="/san-pham"
          className="text-xs text-ink-mute hover:text-ink uppercase tracking-wider"
        >
          ← Tiếp tục xem sản phẩm
        </Link>
      </div>
    </div>
  );
}
