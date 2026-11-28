import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCustomerSession } from '@/lib/auth/session';
import { customerSignOutAction } from '@/lib/actions/auth';
import { SectionHeading } from '@/components/public/SectionHeading';

export default async function CustomerAccountPage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect('/dang-nhap?redirect=/tai-khoan');
  }

  return (
    <div className="max-w-[900px] mx-auto px-6 md:px-10 py-12 md:py-16 space-y-10">
      <SectionHeading
        number="01"
        label="MEMBER ACCOUNT"
        title={`Xin chào, ${session.name}`}
        subtitle="Quản lý thông tin nhận hàng và tiếp tục đặt các sản phẩm nội địa Nhật Bản."
      />

      <div className="bg-paper border border-stone-200 p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Họ và tên</p>
            <p className="font-medium text-ink mt-1">{session.name}</p>
          </div>
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Email</p>
            <p className="font-medium text-ink mt-1">{session.email}</p>
          </div>
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Số điện thoại / Zalo</p>
            <p className="font-mono text-ink mt-1">{session.phone || 'Chưa cập nhật'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-mute uppercase tracking-wider">Địa chỉ nhận hàng</p>
            <p className="text-ink mt-1">{session.address || 'Chưa cập nhật'}</p>
          </div>
        </div>

        <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dat-hang"
              className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
            >
              Đặt hàng ngay →
            </Link>
            <Link
              href="/tra-cuu-don"
              className="px-5 py-2.5 border border-stone-300 text-ink text-xs uppercase tracking-widest font-medium hover:border-ink transition-colors"
            >
              Tra cứu đơn hàng
            </Link>
          </div>

          <form action={customerSignOutAction}>
            <button
              type="submit"
              className="px-4 py-2 text-xs uppercase tracking-widest text-vermilion hover:underline font-medium"
            >
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
