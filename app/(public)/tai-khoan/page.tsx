import React from 'react';
import { redirect } from 'next/navigation';
import { getCustomerSession } from '@/lib/auth/session';
import { getOrdersByCustomer } from '@/lib/queries';
import { CustomerProfileManager } from '@/components/public/CustomerProfileManager';

export const revalidate = 0;

export const metadata = {
  title: 'Tài Khoản Khách Hàng | MISE JAPAN',
  description: 'Quản lý đơn hàng order hàng Nhật, cập nhật địa chỉ giao hàng và thông tin cá nhân.',
};

export default async function CustomerAccountPage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect('/dang-nhap?redirect=/tai-khoan');
  }

  // BUG-SEC-001 FIX: Truyền đúng session.id để lọc đơn của chính user đang đăng nhập
  const orders = await getOrdersByCustomer(session.id);

  return (
    <div className="max-w-[1000px] mx-auto px-5 sm:px-6 md:px-10 py-10 md:py-16">
      <CustomerProfileManager session={session} orders={orders} />
    </div>
  );
}
