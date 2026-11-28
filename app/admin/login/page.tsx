'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HankoStamp } from '@/components/public/HankoStamp';
import { adminSignInAction } from '@/lib/actions/auth';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    const res = await adminSignInAction(email, password);
    setIsLoading(false);

    if (res.ok) {
      router.push('/admin');
      router.refresh();
    } else {
      setErrorMsg(res.error || 'Đăng nhập quản trị thất bại.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-paper">
      <div className="w-full max-w-md bg-paper border border-stone-200 p-8 md:p-10 shadow-xs space-y-6">
        <div className="bg-vermilion/10 border border-vermilion/30 p-2.5 text-center text-xs text-vermilion font-medium">
          🔒 CỔNG QUẢN TRỊ VIÊN (ADMIN PORTAL)
        </div>

        <div className="text-center space-y-3">
          <HankoStamp text="管理" size="md" />
          <h1 className="font-serif-jp text-2xl font-medium text-ink">
            Đăng Nhập Quản Trị Viên
          </h1>
          <p className="text-xs text-ink-mute tracking-wider uppercase">
            Dành riêng cho chủ shop quản lý đơn hàng & sản phẩm
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs">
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

        <div className="pt-3 border-t border-stone-200 space-y-2 text-center text-xs">
          <div>
            <span className="text-ink-mute">Bạn là khách mua hàng? </span>
            <Link
              href="/dang-nhap"
              className="text-vermilion font-medium hover:underline inline-block ml-1"
            >
              Đăng nhập Khách hàng tại đây →
            </Link>
          </div>
          <div>
            <Link
              href="/"
              className="text-xs text-ink-mute hover:text-ink tracking-wider uppercase block pt-1"
            >
              ← Quay về trang chủ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
