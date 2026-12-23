import React from 'react';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/Sidebar';
import { getAdminSession, isSupabaseConfigured } from '@/lib/auth/session';
import { hasServiceRoleKey } from '@/lib/supabase/admin';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen flex bg-paper">
      <AdminSidebar adminEmail={adminSession.email} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-stone-200 bg-paper/80 backdrop-blur-xs px-8 flex items-center justify-between">
          <div className="text-xs uppercase tracking-widest text-ink-mute">
            Hệ Thống Quản Lý Order Bay Nhật Bản
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                isSupabaseConfigured() ? 'bg-success' : 'bg-amber-500'
              }`}
            />
            <span className="text-ink font-medium">{adminSession.email}</span>
          </div>
        </header>

        {!isSupabaseConfigured() && (
          <div className="mx-8 mt-6 p-4 bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-1">
            <p className="font-semibold uppercase tracking-wider">
              ⚠ Chưa kết nối Database Supabase trên môi trường này
            </p>
            <p>
              Nếu bạn đang chạy trên <strong>Vercel</strong>, hãy vào{' '}
              <strong>Vercel → Settings → Environment Variables</strong> thêm đủ 3 biến{' '}
              <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,{' '}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> rồi bấm <strong>Redeploy</strong> để lưu dữ liệu thật.
            </p>
          </div>
        )}

        {isSupabaseConfigured() && !hasServiceRoleKey() && (
          <div className="mx-8 mt-6 p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            Lưu ý: Thiếu biến <code>SUPABASE_SERVICE_ROLE_KEY</code> trên môi trường này (hệ thống đang tự động dùng phiên JWT Admin để ghi dữ liệu).
          </div>
        )}

        <main className="p-8 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
