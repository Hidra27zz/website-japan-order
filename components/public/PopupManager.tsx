'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Popup } from '@/types/cms';

export function PopupManager({ popup }: { popup?: Popup | null }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!popup || !popup.is_active) return;

    const storageKey = `mise_popup_${popup.id}`;

    if (popup.frequency === 'once') {
      const shown = localStorage.getItem(storageKey);
      if (!shown) {
        setIsOpen(true);
      }
    } else if (popup.frequency === 'every_session') {
      const shown = sessionStorage.getItem(storageKey);
      if (!shown) {
        setIsOpen(true);
      }
    } else {
      // always
      setIsOpen(true);
    }
  }, [popup]);

  const handleClose = () => {
    if (popup) {
      const storageKey = `mise_popup_${popup.id}`;
      if (popup.frequency === 'once') {
        localStorage.setItem(storageKey, 'true');
      } else if (popup.frequency === 'every_session') {
        sessionStorage.setItem(storageKey, 'true');
      }
    }
    setIsOpen(false);
  };

  if (!isOpen || !popup) return null;

  // 1. Modal type
  if (popup.type === 'modal') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="bg-white max-w-md w-full border border-stone-200 shadow-xl overflow-hidden relative p-6 space-y-4">
          <button
            type="button"
            aria-label="Đóng cửa sổ"
            onClick={handleClose}
            className="absolute top-4 right-4 text-stone-400 hover:text-ink text-xl font-light w-8 h-8 flex items-center justify-center rounded-full hover:bg-stone-100"
          >
            ×
          </button>

          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-vermilion">
              Thông Báo Mới
            </span>
            <h3 className="text-xl font-bold text-ink leading-snug">
              {popup.title}
            </h3>
          </div>

          <p className="text-sm text-ink-soft leading-relaxed whitespace-pre-line">
            {popup.content?.message}
          </p>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 border border-stone-300 text-xs uppercase tracking-wider font-medium text-ink-soft hover:text-ink"
            >
              Đóng
            </button>
            {popup.content?.button_text && popup.content?.button_url && (
              <Link
                href={popup.content.button_url}
                onClick={handleClose}
                className="px-5 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90 transition-colors"
              >
                {popup.content.button_text} →
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. Top bar type
  if (popup.type === 'top_bar') {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-vermilion text-white py-2.5 px-4 text-xs font-medium shadow-md">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
          <div className="flex-1 text-center truncate">
            <span className="font-bold mr-2">[{popup.title}]</span>
            <span>{popup.content?.message}</span>
            {popup.content?.button_text && popup.content?.button_url && (
              <Link
                href={popup.content.button_url}
                onClick={handleClose}
                className="ml-3 underline font-semibold hover:text-stone-200"
              >
                {popup.content.button_text} →
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label="Đóng thanh thông báo"
            onClick={handleClose}
            className="text-white hover:text-stone-200 text-base leading-none"
          >
            ×
          </button>
        </div>
      </div>
    );
  }

  // 3. Bottom bar type
  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full bg-white border border-stone-300 shadow-xl p-4 space-y-2 animate-in slide-in-from-bottom duration-300">
      <div className="flex justify-between items-start">
        <h4 className="font-bold text-sm text-ink">{popup.title}</h4>
        <button
          type="button"
          aria-label="Đóng popup thông báo"
          onClick={handleClose}
          className="text-stone-400 hover:text-ink text-base"
        >
          ×
        </button>
      </div>
      <p className="text-xs text-ink-soft leading-relaxed">
        {popup.content?.message}
      </p>
      {popup.content?.button_text && popup.content?.button_url && (
        <div className="pt-1">
          <Link
            href={popup.content.button_url}
            onClick={handleClose}
            className="inline-block text-xs font-semibold text-vermilion hover:underline"
          >
            {popup.content.button_text} →
          </Link>
        </div>
      )}
    </div>
  );
}
