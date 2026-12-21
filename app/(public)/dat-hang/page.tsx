import React from 'react';
import { redirect } from 'next/navigation';
import { getProducts, getBatches, getProductBySlug, getOpenBatchPriceMap } from '@/lib/queries';
import { getCustomerSession } from '@/lib/auth/session';
import { getSiteSettings } from '@/lib/settings';
import { SectionHeading } from '@/components/public/SectionHeading';
import { OrderForm } from '@/components/public/OrderForm';

interface OrderPageProps {
  searchParams: Promise<{
    product?: string;
    batch?: string;
  }>;
}

export const revalidate = 0;

export default async function OrderPage({ searchParams }: OrderPageProps) {
  const { product: productSlug, batch: batchId } = await searchParams;
  const session = await getCustomerSession();

  if (!session) {
    const query = new URLSearchParams();
    if (productSlug) query.set('product', productSlug);
    if (batchId) query.set('batch', batchId);
    const qs = query.toString();
    const target = qs ? `/dat-hang?${qs}` : '/dat-hang';
    redirect(`/dang-nhap?redirect=${encodeURIComponent(target)}`);
  }

  const [products, batches, prefilledProduct, settings, priceMap] = await Promise.all([
    getProducts({ limit: 100 }),
    getBatches('open'),
    productSlug ? getProductBySlug(productSlug) : null,
    getSiteSettings(),
    getOpenBatchPriceMap(),
  ]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16">
      <SectionHeading
        number="02"
        label="ORDER RESERVATION"
        title="Gửi Yêu Cầu Đặt Hàng"
        subtitle={`Xin chào ${session.name}. Kiểm tra thông tin nhận hàng và danh sách món đồ cần gom bên dưới.`}
      />

      <OrderForm
        products={products}
        batches={batches}
        prefilledProduct={prefilledProduct}
        customer={session}
        settings={settings}
        priceMap={priceMap}
      />
    </div>
  );
}
