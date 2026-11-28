'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HankoStamp } from '@/components/public/HankoStamp';
import { adminSignOutAction } from '@/lib/actions/auth';

interface NavGroup {
  groupTitle?: string;
  items: {
    href: string;
    label: string;
    badge?: string;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { href: '/admin', label: 'Tổng quan' },
    ],
  },
  {
    groupTitle: 'Bán Hàng & Đơn Hàng',
    items: [
      { href: '/admin/san-pham', label: 'Sản phẩm' },
      { href: '/admin/dot-order', label: 'Đợt order' },
      { href: '/admin/don-hang', label: 'Đơn hàng' },
      { href: '/admin/khach-hang', label: 'Khách hàng' },
      { href: '/admin/chat', label: 'Hộp thư Chat', badge: 'Realtime' },
    ],
  },
  {
    groupTitle: 'Quản Lý Nội Dung (CMS)',
    items: [
      { href: '/admin/noi-dung/trang-chu', label: 'Trang chủ' },
      { href: '/admin/noi-dung/chinh-sach', label: 'Chính sách' },
      { href: '/admin/noi-dung/faq', label: 'FAQ / Hỏi đáp' },
      { href: '/admin/noi-dung/menu', label: 'Menu điều hướng' },
      { href: '/admin/noi-dung/popup', label: 'Popup & Banner' },
    ],
  },
  {
    groupTitle: 'Hệ Thống',
    items: [
      { href: '/admin/cai-dat', label: 'Cấu hình Shop' },
    ],
  },
];

export function AdminSidebar({ adminEmail }: { adminEmail?: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-paper border-r border-stone-200 min-h-screen flex flex-col justify-between shrink-0">
      <div className="overflow-y-auto max-h-[calc(100vh-140px)]">
        <div className="h-20 flex items-center px-6 border-b border-stone-200 gap-3">
          <HankoStamp text="ADMIN" size="sm" />
          <div>
            <span className="font-serif-jp text-lg font-medium text-ink block leading-none">
              MISE ADMIN
            </span>
            <span className="text-[10px] uppercase tracking-widest text-ink-mute">
              Trang Quản Trị
            </span>
          </div>
        </div>

        <nav className="p-4 space-y-4">
          {NAV_GROUPS.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              {group.groupTitle && (
                <div className="px-4 pb-1 pt-2 text-[10px] font-semibold tracking-wider text-ink-mute/70 uppercase">
                  {group.groupTitle}
                </div>
              )}
              {group.items.map((item) => {
                const isActive =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-4 py-2.5 text-xs uppercase tracking-widest font-medium transition-all ${
                      isActive
                        ? 'border-l-2 border-vermilion pl-4 text-ink bg-paper-warm font-semibold'
                        : 'text-ink-mute hover:text-ink hover:bg-paper-warm/50 border-l-2 border-transparent'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-vermilion/10 text-vermilion rounded-xs font-normal">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-stone-200 space-y-3 bg-paper">
        {adminEmail && (
          <p className="px-4 text-[11px] text-ink-mute truncate">{adminEmail}</p>
        )}
        <Link
          href="/"
          target="_blank"
          className="block px-4 py-1.5 text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ↗ Xem Web Khách Hàng
        </Link>
        <form action={adminSignOutAction}>
          <button
            type="submit"
            className="w-full text-left px-4 py-1.5 text-xs uppercase tracking-widest text-vermilion hover:bg-vermilion-bg transition-colors font-medium"
          >
            Đăng xuất tài khoản
          </button>
        </form>
      </div>
    </aside>
  );
}
