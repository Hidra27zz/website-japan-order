'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  setPendingToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
  setPendingToast: () => {},
});

const PENDING_TOAST_KEY = 'mise_pending_toast';

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  const setPendingToast = useCallback((message: string, type: ToastType = 'success') => {
    try {
      sessionStorage.setItem(PENDING_TOAST_KEY, JSON.stringify({ message, type }));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Tự động hiển thị thông báo chờ sau khi chuyển trang (login, register, create, edit...)
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_TOAST_KEY);
      if (raw) {
        sessionStorage.removeItem(PENDING_TOAST_KEY);
        const parsed = JSON.parse(raw) as { message?: string; type?: ToastType };
        if (parsed.message) {
          showToast(parsed.message, parsed.type || 'success');
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, setPendingToast }}>
      {children}

      {/* Toast Container — Japanese Minimalism, no emoji */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
        >
          {toasts.map((t) => {
            const accentClass =
              t.type === 'error'
                ? 'border-l-vermilion text-vermilion'
                : 'border-l-ink text-ink';
            const dotClass =
              t.type === 'error' ? 'bg-vermilion' : 'bg-ink';

            return (
              <div
                key={t.id}
                role="status"
                className={`pointer-events-auto bg-paper border border-stone-200 border-l-2 ${accentClass} px-4 py-3 shadow-md flex items-start justify-between gap-3`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${dotClass}`} />
                  <p className="text-xs sm:text-sm font-medium leading-snug text-ink">
                    {t.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Đóng thông báo"
                  className="text-xs text-ink-mute hover:text-ink px-1 leading-none shrink-0"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}
