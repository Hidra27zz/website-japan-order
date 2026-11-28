import React from 'react';
import { getProducts, getBatches, getProductBySlug } from '@/lib/queries';
import { SectionHeading } from '@/components/public/SectionHeading';
import { OrderForm } from '@/components/public/OrderForm';

interface OrderPageProps {
  searchParams: Promise<{
    product?: string;
    batch?: string;
  }>;
}

export const revalidate = 60;

export default async function OrderPage({ searchParams }: OrderPageProps) {
  const { product: productSlug } = await searchParams;

  const [products, batches, prefilledProduct] = await Promise.all([
    getProducts({ limit: 100 }),
    getBatches('open'),
    productSlug ? getProductBySlug(productSlug) : null,
  ]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16">
      <SectionHeading
        number="02"
        label="ORDER RESERVATION"
        title="Gửi Yêu Cầu Đặt Hàng"
        subtitle="Không cần tạo tài khoản rườm rà. Bạn chỉ cần nhập thông tin liên lạc và danh sách món đồ cần gom, chủ shop sẽ liên hệ qua Zalo trong 24h."
      />

      <OrderForm
        products={products}
        batches={batches}
        prefilledProduct={prefilledProduct}
      />
    </div>
  );
}
