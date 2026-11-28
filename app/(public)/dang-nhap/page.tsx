import React from 'react';
import { redirect } from 'next/navigation';
import { getCustomerSession } from '@/lib/auth/session';
import { CustomerAuthForm } from './CustomerAuthForm';

export default async function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const { redirect: redirectParam } = await searchParams;
  const redirectTo =
    redirectParam && redirectParam.startsWith('/') ? redirectParam : '/tai-khoan';

  const session = await getCustomerSession();
  if (session) {
    redirect(redirectTo);
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-14 md:py-20">
      <CustomerAuthForm redirectTo={redirectTo} />
    </div>
  );
}
