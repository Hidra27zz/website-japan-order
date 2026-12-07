'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import type { CustomerSession } from '@/lib/auth/session';

interface HeaderNavProps {
  customer: CustomerSession | null;
}

export function HeaderNav({ customer }: HeaderNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Đóng menu khi resize lên desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Khóa scroll body khi menu mở
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Desktop Navigation Links — hiển thị từ lg (1024px) trở lên */}
      <nav className="hidden lg:flex items-center gap-7">
        <Link href="/san-pham" className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium">
          Sản phẩm
        </Link>
        <Link href="/dot-order" className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium">
          Đợt gom hàng
        </Link>
        <Link href="/tra-cuu-don" className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium">
          Tra cứu đơn
        </Link>
        <Link href="/lien-he" className="text-xs uppercase tracking-widest text-ink hover:text-vermilion transition-colors font-medium">
          Liên hệ
        </Link>
      </nav>

      {/* Desktop Actions — hiển thị từ lg trở lên */}
      <div className="hidden lg:flex items-center gap-3">
        {customer ? (
          <Link href="/tai-khoan" className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-stone-300 text-xs text-ink hover:border-ink transition-colors font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-vermilion" />
            <span className="max-w-[120px] truncate">{customer.name}</span>
          </Link>
        ) : (
          <Link href="/dang-nhap" className="px-3.5 py-1.5 border border-stone-300 text-xs uppercase tracking-widest text-ink hover:border-ink transition-colors font-medium">
            Đăng nhập
          </Link>
        )}
        <Link href="/dat-hang" className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors duration-200">
          Đặt hàng
        </Link>
      </div>

      {/* Hamburger — hiển thị khi < lg */}
      <div className="flex lg:hidden items-center gap-2">
        <Link href="/dat-hang" className="px-3.5 py-2 bg-ink text-paper text-[11px] uppercase tracking-wider font-medium hover:bg-vermilion transition-colors">
          Đặt hàng
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={mobileMenuOpen}
          className="p-2.5 border border-stone-300 text-ink hover:border-ink transition-colors"
        >
          {mobileMenuOpen ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="2" y1="2" x2="16" y2="16" /><line x1="16" y1="2" x2="2" y2="16" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="2" y1="5" x2="16" y2="5" /><line x1="2" y1="9" x2="16" y2="9" /><line x1="2" y1="13" x2="16" y2="13" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer — full overlay */}
      {mobileMenuOpen && (
        <>
          {/* Overlay backdrop */}
          <div
            className="fixed inset-0 bg-ink/40 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          {/* Drawer panel */}
          <div className="fixed inset-x-0 top-20 bottom-0 bg-paper z-50 lg:hidden overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Nav links */}
              <nav className="space-y-1">
                {[
                  { href: '/san-pham', label: 'Sản phẩm nội địa Nhật' },
                  { href: '/dot-order', label: 'Lịch đợt gom hàng' },
                  { href: '/tra-cuu-don', label: 'Tra cứu đơn hàng' },
                  { href: '/lien-he', label: 'Liên hệ hỗ trợ' },
                ].map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3.5 px-4 text-sm font-medium text-ink hover:bg-paper-warm hover:text-vermilion transition-colors border-b border-stone-100 last:border-0"
                  >
                    {label}
                    <span className="text-stone-300 text-xs">→</span>
                  </Link>
                ))}
              </nav>

              {/* Account section */}
              <div className="border-t border-stone-200 pt-5">
                {customer ? (
                  <Link
                    href="/tai-khoan"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between w-full p-4 bg-paper-warm border border-stone-200"
                  >
                    <div>
                      <p className="text-xs text-ink-mute uppercase tracking-wider mb-0.5">Tài khoản</p>
                      <p className="text-sm font-semibold text-ink">{customer.name}</p>
                    </div>
                    <span className="text-vermilion text-sm">Chi tiết →</span>
                  </Link>
                ) : (
                  <div className="space-y-2">
                    <Link
                      href="/dang-nhap"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full py-3 px-4 text-center text-sm font-semibold bg-ink text-paper hover:bg-vermilion transition-colors"
                    >
                      Đăng nhập
                    </Link>
                    <p className="text-[11px] text-ink-mute text-center">
                      Đặt đơn và theo dõi trạng thái giao hàng
                    </p>
                  </div>
                )}
              </div>

              {/* Quick contact */}
              <div className="bg-paper-warm border border-stone-200 p-4 space-y-1">
                <p className="text-[11px] uppercase tracking-widest text-ink-mute font-medium">Hỗ trợ nhanh</p>
                <a href="tel:0901234567" className="block text-sm font-semibold text-ink hover:text-vermilion tabular-nums">
                  Hotline: 0901 234 567
                </a>
                <p className="text-[11px] text-ink-mute">Zalo · 8:00 – 22:00 hàng ngày</p>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
