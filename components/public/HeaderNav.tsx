'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { CustomerSession, AdminSession } from '@/lib/auth/session';

interface HeaderNavProps {
  customer: CustomerSession | null;
  admin: AdminSession | null;
}

export function HeaderNav({ customer, admin }: HeaderNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);

  return (
    <>
      {/* Desktop Navigation Links */}
      <nav className="hidden lg:flex items-center gap-7">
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

      {/* Desktop Actions */}
      <div className="hidden sm:flex items-center gap-3">
        {/* Admin Session Badge if logged in */}
        {admin && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-paper-warm border border-vermilion/50 text-vermilion text-xs uppercase tracking-wider font-semibold hover:bg-vermilion hover:text-paper transition-all"
            title="Đang đăng nhập quyền Quản trị viên"
          >
            <span className="w-2 h-2 rounded-full bg-vermilion animate-pulse" />
            <span>Admin</span>
          </Link>
        )}

        {/* Customer Session or Login Dropdown */}
        {customer ? (
          <Link
            href="/tai-khoan"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-300 text-xs text-ink hover:border-ink transition-colors font-medium"
          >
            <span className="text-ink-mute">👤</span>
            <span className="max-w-[120px] truncate">{customer.name}</span>
          </Link>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => setLoginMenuOpen(!loginMenuOpen)}
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-stone-300 text-xs uppercase tracking-widest text-ink hover:border-ink transition-colors font-medium"
            >
              <span>Đăng nhập</span>
              <span className="text-[10px] text-ink-mute">▼</span>
            </button>

            {loginMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setLoginMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-paper border border-stone-300 shadow-lg py-2 z-50 text-xs">
                  <div className="px-4 py-2 border-b border-stone-200">
                    <p className="font-semibold text-ink uppercase tracking-wider text-[11px]">
                      Chọn cổng đăng nhập
                    </p>
                  </div>
                  <Link
                    href="/dang-nhap"
                    onClick={() => setLoginMenuOpen(false)}
                    className="block px-4 py-2.5 text-ink hover:bg-paper-warm transition-colors"
                  >
                    <p className="font-medium text-vermilion">👤 Khách hàng / Thành viên</p>
                    <p className="text-[11px] text-ink-mute mt-0.5">
                      Dành cho người mua hàng đặt đơn & theo dõi
                    </p>
                  </Link>
                  <Link
                    href="/admin/login"
                    onClick={() => setLoginMenuOpen(false)}
                    className="block px-4 py-2.5 text-ink hover:bg-paper-warm transition-colors border-t border-stone-100"
                  >
                    <p className="font-medium text-ink">⚙️ Quản trị viên (Admin)</p>
                    <p className="text-[11px] text-ink-mute mt-0.5">
                      Dành cho chủ shop quản lý đơn & sản phẩm
                    </p>
                  </Link>
                </div>
              </>
            )}
          </div>
        )}

        {/* CTA Button */}
        <Link
          href="/dat-hang"
          className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors duration-200 shadow-xs"
        >
          Đặt hàng
        </Link>
      </div>

      {/* Mobile Hamburger Toggle Button */}
      <div className="flex sm:hidden items-center gap-2">
        <Link
          href="/dat-hang"
          className="px-3.5 py-2 bg-ink text-paper text-[11px] uppercase tracking-wider font-medium hover:bg-vermilion transition-colors"
        >
          Đặt hàng
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
          className="p-2 border border-stone-300 text-ink hover:border-ink transition-colors text-base"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-20 bg-paper border-b border-stone-300 shadow-xl p-6 sm:hidden z-50 space-y-5 animate-in fade-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-3 pb-4 border-b border-stone-200 text-sm">
            <Link
              href="/san-pham"
              onClick={() => setMobileMenuOpen(false)}
              className="text-ink hover:text-vermilion font-medium"
            >
              Sản phẩm nội địa Nhật
            </Link>
            <Link
              href="/dot-order"
              onClick={() => setMobileMenuOpen(false)}
              className="text-ink hover:text-vermilion font-medium"
            >
              Lịch đợt gom hàng
            </Link>
            <Link
              href="/tra-cuu-don"
              onClick={() => setMobileMenuOpen(false)}
              className="text-ink hover:text-vermilion font-medium"
            >
              Tra cứu đơn hàng
            </Link>
            <Link
              href="/lien-he"
              onClick={() => setMobileMenuOpen(false)}
              className="text-ink hover:text-vermilion font-medium"
            >
              Liên hệ hỗ trợ
            </Link>
          </nav>

          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-widest text-ink-mute font-semibold">
              Tài Khoản & Quản Trị
            </p>

            {customer ? (
              <Link
                href="/tai-khoan"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 bg-paper-warm border border-stone-200 text-xs"
              >
                <span>👤 Tài khoản: <strong>{customer.name}</strong></span>
                <span className="text-vermilion">Chi tiết →</span>
              </Link>
            ) : (
              <Link
                href="/dang-nhap"
                onClick={() => setMobileMenuOpen(false)}
                className="block p-3 bg-paper-warm border border-stone-200 text-xs hover:border-ink"
              >
                <p className="font-semibold text-vermilion">👤 Đăng nhập Khách hàng</p>
                <p className="text-[11px] text-ink-mute mt-0.5">Đặt đơn và theo dõi trạng thái</p>
              </Link>
            )}

            {admin ? (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block p-3 bg-vermilion/10 border border-vermilion/40 text-xs"
              >
                <p className="font-semibold text-vermilion">⚙️ Bảng Quản trị Admin</p>
                <p className="text-[11px] text-ink-mute mt-0.5">Quản lý đơn hàng & sản phẩm</p>
              </Link>
            ) : (
              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block p-3 border border-stone-200 text-xs text-ink-mute hover:text-ink hover:border-ink"
              >
                <p className="font-medium text-ink">⚙️ Đăng nhập Quản trị (Admin)</p>
                <p className="text-[11px] text-ink-mute mt-0.5">Dành cho chủ shop quản lý</p>
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
