import React from 'react';
import { getAllPopups } from '@/lib/queries/content';
import { PopupListEditor } from '@/components/admin/cms/PopupListEditor';

export const revalidate = 0;

export const metadata = {
  title: 'Quản lý Popup & Banner | MISE ADMIN',
};

export default async function AdminPopupCmsPage() {
  const popups = await getAllPopups();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Quản Lý Popup & Banner Khuyến Mãi</h1>
        <p className="text-xs text-ink-mute mt-1">
          Cài đặt cửa sổ popup chào mừng, thông báo khuyến mãi và thanh tin tức nổi
        </p>
      </div>

      <PopupListEditor initialPopups={popups} />
    </div>
  );
}
