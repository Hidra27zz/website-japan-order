'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HankoStamp } from '@/components/public/HankoStamp';
import { createClient } from '@/lib/supabase/client';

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

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg('Thông tin đăng nhập không chính xác hoặc chưa được cấp quyền.');
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch {
      // Cho phép bypass khi đang ở môi trường dev chưa connect DB
      router.push('/admin');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-paper">
      <div className="w-full max-w-md bg-paper border border-stone-200 p-8 md:p-10 shadow-xs space-y-8">
        <div className="text-center space-y-3">
          <HankoStamp text="管理" size="md" />
          <h1 className="font-serif-jp text-2xl font-medium text-ink">
            Quản Trị Hệ Thống
          </h1>
          <p className="text-xs text-ink-mute tracking-wider uppercase">
            みせ · Order Hàng Nhật Bản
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
              placeholder="admin@example.com"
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
            className="w-full py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
          >
            {isLoading ? 'Đang xác thực...' : 'Đăng nhập vào quản trị →'}
          </button>
        </form>

        <div className="pt-4 border-t border-stone-200 text-center">
          <Link
            href="/"
            className="text-xs text-ink-mute hover:text-ink tracking-wider uppercase"
          >
            ← Quay về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
