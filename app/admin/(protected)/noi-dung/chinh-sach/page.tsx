import React from 'react';
import { getPolicies } from '@/lib/queries/content';
import { PolicyListEditor } from '@/components/admin/cms/PolicyListEditor';

export const revalidate = 0;

export const metadata = {
  title: 'Quản lý Chính sách | MISE ADMIN',
};

export default async function AdminPoliciesCmsPage() {
  const policies = await getPolicies(true); // include inactive

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Quản Lý Chính Sách & Điều Khoản</h1>
        <p className="text-xs text-ink-mute mt-1">
          Chỉnh sửa chính sách đổi trả, bảo hành, vận chuyển, thanh toán hiển thị cho khách hàng
        </p>
      </div>

      <PolicyListEditor initialPolicies={policies} />
    </div>
  );
}
