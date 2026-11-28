import React from 'react';
import Link from 'next/link';
import { HankoStamp } from './HankoStamp';
import { HeaderNav } from './HeaderNav';
import { getCustomerSession } from '@/lib/auth/session';

export async function Header() {
  const customer = await getCustomerSession();

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        {/* Brand Logo & Hanko */}
        <Link href="/" className="flex items-center gap-3 group">
          <HankoStamp text="MISE" size="sm" />
          <div className="flex flex-col">
            <span className="text-xl md:text-2xl font-bold tracking-tight text-ink group-hover:text-vermilion transition-colors font-sans">
              MISE JAPAN
            </span>
            <span className="text-[10px] uppercase tracking-widest text-ink-mute -mt-1 font-medium">
              Hàng Nhật Nội Địa
            </span>
          </div>
        </Link>

        {/* Client Interactive Nav (Desktop & Mobile) */}
        <HeaderNav customer={customer} />
      </div>
    </header>
  );
}
