import React from 'react';
import Link from 'next/link';
import { HankoStamp } from './HankoStamp';
import { HeaderNav } from './HeaderNav';
import { getCustomerSession, getAdminSession } from '@/lib/auth/session';

export async function Header() {
  const [customer, admin] = await Promise.all([
    getCustomerSession(),
    getAdminSession(),
  ]);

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

        {/* Client Interactive Nav (Desktop & Mobile, with Customer/Admin separation) */}
        <HeaderNav customer={customer} admin={admin} />
      </div>
    </header>
  );
}
