import React from 'react';
import { getMenuItems } from '@/lib/queries/content';
import { MenuListEditor } from '@/components/admin/cms/MenuListEditor';

export const revalidate = 0;

export const metadata = {
  title: 'Quản lý Menu | MISE ADMIN',
};

export default async function AdminMenuCmsPage() {
  const [headerItems, footerItems] = await Promise.all([
    getMenuItems('header', true),
    getMenuItems('footer', true),
  ]);

  const allItems = [...headerItems, ...footerItems];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Quản Lý Menu Điều Hướng</h1>
        <p className="text-xs text-ink-mute mt-1">
          Chỉnh sửa các liên kết thanh menu trên cùng (Header) và chân trang (Footer)
        </p>
      </div>

      <MenuListEditor initialItems={allItems} />
    </div>
  );
}
