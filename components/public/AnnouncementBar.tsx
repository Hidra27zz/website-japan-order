'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { AnnouncementContent } from '@/types/cms';

export function AnnouncementBar({
  announcement,
}: {
  announcement?: AnnouncementContent | null;
}) {
  const [dismissed, setDismissed] = useState(false);

  if (!announcement || !announcement.enabled || dismissed) {
    return null;
  }

  return (
    <aside aria-label="Thông báo đầu trang" className="bg-ink text-paper py-2 px-4 text-xs font-medium tracking-wide border-b border-stone-800 transition-all">
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
        <div className="flex-1 text-center truncate">
          <span>{announcement.text}</span>
          {announcement.link_text && announcement.link_url && (
            <Link
              href={announcement.link_url}
              className="ml-3 underline font-semibold text-vermilion hover:text-white transition-colors"
            >
              {announcement.link_text} →
            </Link>
          )}
        </div>
        <button
          type="button"
          aria-label="Đóng thông báo đầu trang"
          onClick={() => setDismissed(true)}
          className="text-stone-400 hover:text-white text-sm px-1 leading-none"
        >
          ×
        </button>
      </div>
    </aside>
  );
}
