import React from 'react';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/Sidebar';
import { getAdminSession } from '@/lib/auth/session';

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
            <span className="h-2 w-2 rounded-full bg-success" />
            <span className="text-ink font-medium">{adminSession.email}</span>
          </div>
        </header>

        <main className="p-8 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
