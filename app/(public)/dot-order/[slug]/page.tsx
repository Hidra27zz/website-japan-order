import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBatchBySlug } from '@/lib/queries';
import { formatDate, formatVND } from '@/lib/utils';
import { BatchStatusBadge } from '@/components/public/BatchStatusBadge';

interface BatchDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 60;

export default async function BatchDetailPage({
  params,
}: BatchDetailPageProps) {
  const { slug } = await params;
  const batch = await getBatchBySlug(slug);

  if (!batch) {
    notFound();
  }

  const cover =
    batch.cover_image ||
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=80';

  const batchProducts = batch.batch_products || [];

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-mute mb-8 uppercase tracking-widest">
        <Link href="/" className="hover:text-ink">Trang chủ</Link>
        <span>/</span>
        <Link href="/dot-order" className="hover:text-ink">Đợt gom hàng</Link>
        <span>/</span>
        <span className="text-ink truncate">{batch.title}</span>
      </nav>

      {/* Hero đợt order */}
      <div className="relative aspect-[21/9] w-full bg-paper-warm border border-stone-200 overflow-hidden mb-12">
        <Image src={cover} alt={batch.title} fill priority className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
        <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 text-paper space-y-2 max-w-2xl">
          <BatchStatusBadge status={batch.status} />
          <h1 className="font-serif-jp text-3xl md:text-5xl font-medium leading-tight">
            {batch.title}
          </h1>
          <p className="text-xs md:text-sm text-paper/80 font-light">
            Mở: {formatDate(batch.open_at)} — Chốt: {formatDate(batch.close_at)} — Dự kiến về:{' '}
            {formatDate(batch.expected_arrival)}
          </p>
        </div>
      </div>

      {/* Thông tin đợt & Ghi chú cước */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-16 border-b border-stone-200">
        <div className="md:col-span-2 space-y-4">
          <h3 className="label-caps text-ink">THÔNG BÁO VỀ CHUYẾN HÀNG</h3>
          <p className="text-ink-soft text-base leading-relaxed whitespace-pre-wrap font-light">
            {batch.description || 'Chuyến hàng gom xách tay trực tiếp bằng đường hàng không.'}
          </p>
        </div>

        <div className="bg-paper-warm p-6 border border-stone-200 space-y-4">
          <h4 className="label-caps text-ink">QUY ĐỊNH GOM HÀNG</h4>
          <div className="text-xs space-y-2 text-ink-soft">
            <p>• <strong>Cọc trước:</strong> 50% giá trị đơn hàng</p>
            <p>• <strong>Tỷ giá tham chiếu:</strong> {batch.exchange_rate ? `1 JPY = ${batch.exchange_rate} VNĐ` : 'Theo biến động thị trường'}</p>
            <p>• <strong>Giao hàng:</strong> {batch.shipping_note || 'Đồng giá 30.000đ nội địa VN'}</p>
          </div>
          {batch.status === 'open' && (
            <Link
              href={`/dat-hang?batch=${batch.id}`}
              className="block w-full py-3 bg-ink text-paper text-center text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
            >
              Gửi danh sách đặt cọc →
            </Link>
          )}
        </div>
      </div>

      {/* Danh sách sản phẩm trong đợt */}
      <section className="pt-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="label-caps text-ink-mute">DANH MỤC ĐỢT NÀY</span>
            <h2 className="font-serif-jp text-3xl text-ink font-medium">
              Sản Phẩm Nhận Gom ({batchProducts.length})
            </h2>
          </div>
        </div>

        {batchProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {batchProducts.map((bp: any) => {
              const p = bp.products;
              if (!p) return null;
              return (
                <div
                  key={bp.id}
                  className="bg-paper border border-stone-200 flex flex-col justify-between"
                >
                  <div className="relative aspect-square w-full bg-paper-warm border-b border-stone-200">
                    <Image
                      src={p.images?.[0] || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'}
                      alt={p.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif-jp text-base font-medium text-ink line-clamp-2">
                        {p.name}
                      </h4>
                      {bp.note && (
                        <p className="text-[11px] text-ink-mute mt-1 line-clamp-1 italic">
                          {bp.note}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                      <span className="font-serif-jp text-base font-semibold text-vermilion">
                        {bp.price_vnd ? formatVND(bp.price_vnd) : 'Liên hệ'}
                      </span>
                      <Link
                        href={`/dat-hang?product=${p.slug}`}
                        className="text-[11px] uppercase tracking-wider font-semibold text-ink hover:text-vermilion"
                      >
                        Đặt ngay
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 border border-dashed border-stone-300 text-center text-sm text-ink-mute">
            Chưa có sản phẩm nào được gán vào đợt này.
          </div>
        )}
      </section>
    </div>
  );
}
