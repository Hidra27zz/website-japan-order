'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { HankoStamp } from '@/components/public/HankoStamp';
import { adminSignInAction } from '@/lib/actions/auth';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminLoginPage() {
  const { setPendingToast, showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const res = await adminSignInAction(email, password);
    setIsLoading(false);

    if (res.ok) {
      setSuccessMsg('Đăng nhập quản trị thành công! Đang vào trang quản lý...');
      setPendingToast('Đăng nhập quản trị thành công!', 'success');
      setTimeout(() => {
        window.location.assign('/admin');
      }, 400);
    } else {
      const err = res.error || 'Đăng nhập quản trị thất bại.';
      setErrorMsg(err);
      showToast(err, 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-paper">
      <div className="w-full max-w-md bg-paper border border-stone-200 p-8 md:p-10 shadow-xs space-y-6">
        <div className="bg-vermilion/10 border border-vermilion/30 p-2.5 text-center text-xs text-vermilion font-medium">
          CỔNG QUẢN TRỊ VIÊN (ADMIN PORTAL)
        </div>

        <div className="text-center space-y-3">
          <HankoStamp text="ADMIN" size="md" />
          <h1 className="font-serif-jp text-2xl font-medium text-ink">
            Đăng Nhập Quản Trị Viên
          </h1>
          <p className="text-xs text-ink-mute tracking-wider uppercase">
            Dành riêng cho chủ shop quản lý đơn hàng & sản phẩm
          </p>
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

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Email quản trị
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mise.jp"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isLoading ? 'Đang xác thực...' : 'Đăng nhập quản trị →'}
          </button>
        </form>

        <div className="p-3 bg-paper-warm border border-stone-200 text-[11px] text-ink-mute text-center">
          Tài khoản admin mặc định: <code className="text-ink font-semibold">admin@mise.jp</code> /{' '}
          <code className="text-ink font-semibold">admin123</code>
        </div>

        <div className="pt-3 border-t border-stone-200 text-center text-xs">
          <Link
            href="/"
            className="text-xs text-ink-mute hover:text-ink tracking-wider uppercase block"
          >
            ← Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
