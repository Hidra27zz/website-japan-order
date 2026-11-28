import React from 'react';
import { getSiteSettings } from '@/lib/settings';
import { SettingsForm } from './SettingsForm';

export const revalidate = 0;

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="label-caps text-ink-mute">STORE CONFIGURATION & CONTENT</span>
        <h1 className="text-2xl md:text-3xl font-semibold text-ink mt-1">
          Cài Đặt Cửa Hàng & Nội Dung Trang Khách Hàng
        </h1>
        <p className="text-xs text-ink-mute mt-1">
          Tại đây bạn có thể tùy chỉnh tên shop, hotline, thông tin ngân hàng cọc và toàn bộ nội dung văn bản hiển thị cho khách hàng xem trên website.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
