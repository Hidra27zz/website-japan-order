import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProductBySlug, getProducts } from '@/lib/queries';
import { ProductCard } from '@/components/public/ProductCard';
import ReactMarkdown from 'react-markdown';

interface ProductDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 60;

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: 'Không tìm thấy sản phẩm' };
  }

  const title = `${product.name} | MISE JAPAN — Hàng Nhật Nội Địa`;
  const description =
    product.short_desc ||
    `Sản phẩm nội địa Nhật Bản ${product.name} chính hãng xách tay theo đợt.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // JSON-LD Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images,
    description: product.short_desc || product.description,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Nội địa Nhật',
    },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'VND',
      availability: product.is_active
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  const relatedProducts = (await getProducts({ category: product.category, limit: 4 }))
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3);

  const displayImage =
    product.images?.[0] ||
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-mute mb-8 uppercase tracking-widest">
        <Link href="/" className="hover:text-ink">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/san-pham" className="hover:text-ink">
          Sản phẩm
        </Link>
        <span>/</span>
        <span className="text-ink truncate max-w-[200px] sm:max-w-none">
          {product.name}
        </span>
      </nav>

      {/* Main product showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-stone-200">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/5] w-full bg-paper-warm border border-stone-200 overflow-hidden">
            <Image
              src={displayImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {product.images.map((img: string, idx: number) => (
                <div
                  key={idx}
                  className="relative h-20 w-20 flex-shrink-0 border border-stone-200 bg-paper-warm"
                >
                  <Image src={img} alt={`${product.name} ${idx + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <span className="label-caps text-ink-mute">
                {product.category} · {product.origin || 'Nhật Bản'}
              </span>
              <h1 className="font-serif-jp text-3xl md:text-4xl text-ink font-medium leading-tight mt-2">
                {product.name}
              </h1>
              {product.name_jp && (
                <p className="text-sm text-ink-mute italic font-light mt-1 font-serif-jp">
                  {product.name_jp}
                </p>
              )}
            </div>

            {product.brand && (
              <div className="text-xs uppercase tracking-wider text-ink-soft">
                Thương hiệu: <span className="font-medium text-ink">{product.brand}</span>
              </div>
            )}

            <div className="h-[1px] w-full bg-stone-200" />

            {product.short_desc && (
              <p className="text-ink-soft text-base leading-relaxed font-light">
                {product.short_desc}
              </p>
            )}

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="bg-paper-warm p-5 border border-stone-200 space-y-2">
                <h4 className="label-caps text-ink mb-3">Quy cách & Đặc tính</h4>
                <dl className="grid grid-cols-2 gap-y-2 text-xs">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <React.Fragment key={key}>
                      <dt className="text-ink-mute">{key}:</dt>
                      <dd className="text-ink font-medium">{String(val)}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              </div>
            )}
          </div>

          <div className="pt-8 border-t border-stone-200 mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="label-caps text-ink-mute">Tình trạng order</span>
              <span className="text-xs text-success font-medium">
                ● Nhận gom theo đợt
              </span>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href={`/dat-hang?product=${product.slug}`}
                className="flex-1 py-4 bg-ink text-paper text-center text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
              >
                Đặt hàng món này →
              </Link>
            </div>
            <p className="text-[11px] text-ink-mute text-center">
              Khách chốt đơn không cần thẻ tín dụng. Shop sẽ liên hệ xác nhận và hướng dẫn cọc tiền.
            </p>
          </div>
        </div>
      </div>

      {product.description && (
        <section className="py-16 border-b border-stone-200">
          <h2 className="font-serif-jp text-2xl text-ink font-medium mb-6">
            Mô Tả & Hướng Dẫn Sử Dụng
          </h2>
          <div className="prose prose-stone max-w-none text-ink-soft leading-relaxed text-sm md:text-base">
            <ReactMarkdown>{product.description}</ReactMarkdown>
          </div>
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className="pt-16">
          <h3 className="label-caps text-ink-mute mb-2">CÙNG DANH MỤC</h3>
          <h2 className="font-serif-jp text-2xl md:text-3xl text-ink font-medium mb-8">
            Có Thể Bạn Cũng Thích
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
