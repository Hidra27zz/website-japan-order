import React from 'react';
import Link from 'next/link';
import { HankoStamp } from './HankoStamp';
import { getCustomerSession } from '@/lib/auth/session';

export async function Header() {
  const customer = await getCustomerSession();

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        {/* Brand Logo & Hanko */}
        <Link href="/" className="flex items-center gap-3 group">
          <HankoStamp text="日本" size="sm" />
          <div className="flex flex-col">
            <span className="font-serif-jp text-xl md:text-2xl font-medium tracking-tight text-ink group-hover:text-vermilion transition-colors">
              みせ · MISE
            </span>
            <span className="text-[10px] uppercase tracking-widest text-ink-mute -mt-1">
              Hàng Nhật Tuyển Chọn
            </span>
          </div>
        </Link>

        {/* Navigation Menu */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/san-pham"
            className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium"
          >
            Sản phẩm
          </Link>
          <Link
            href="/dot-order"
            className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium"
          >
            Đợt gom hàng
          </Link>
          <Link
            href="/tra-cuu-don"
            className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium"
          >
            Tra cứu đơn
          </Link>
          <Link
            href="/lien-he"
            className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium"
          >
            Liên hệ
          </Link>
        </nav>

        {/* CTA & Customer Auth */}
        <div className="flex items-center gap-4">
          {customer ? (
            <Link
              href="/tai-khoan"
              className="hidden sm:inline-block text-xs uppercase tracking-widest text-ink hover:text-vermilion font-medium transition-colors"
            >
              {customer.name}
            </Link>
          ) : (
            <Link
              href="/dang-nhap"
              className="hidden sm:inline-block text-xs uppercase tracking-widest text-ink-mute hover:text-ink transition-colors"
            >
              Đăng nhập
            </Link>
          )}
          <Link
            href="/dat-hang"
            className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors duration-200"
          >
            Đặt hàng
          </Link>
        </div>
      </div>
    </header>
  );
}
