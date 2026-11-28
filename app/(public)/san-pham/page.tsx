import React from 'react';
import Link from 'next/link';
import { getProducts } from '@/lib/queries';
import { SectionHeading } from '@/components/public/SectionHeading';
import { ProductCard } from '@/components/public/ProductCard';
import { CATEGORIES } from '@/lib/constants';

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
  }>;
}

export const revalidate = 60;

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { category, q } = await searchParams;
  const currentCategory = category || 'all';

  const products = await getProducts({
    category: currentCategory,
    search: q,
  });

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16">
      {/* Tiêu đề trang */}
      <SectionHeading
        number="02"
        label="CATALOG"
        title="Danh Mục Sản Phẩm"
        subtitle="Mỹ phẩm cao cấp, bột trà xanh Uji và đồ dùng gia đình chất lượng cao từ các thương hiệu hàng đầu Nhật Bản."
      />

      {/* Thanh bộ lọc danh mục và ô tìm kiếm */}
      <div className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-stone-200 pb-6">
        {/* Pills danh mục */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {CATEGORIES.map((cat) => {
            const isActive = currentCategory === cat.key;
            return (
              <Link
                key={cat.key}
                href={cat.key === 'all' ? '/san-pham' : `/san-pham?category=${cat.key}`}
                className={`px-3.5 py-1.5 text-xs uppercase tracking-widest font-medium transition-all ${
                  isActive
                    ? 'bg-ink text-paper border border-ink'
                    : 'text-ink-soft hover:text-ink hover:border-stone-400 border border-transparent'
                }`}
              >
                <span>{cat.label}</span>
                <span className="ml-1 text-[10px] opacity-70">({cat.labelJp})</span>
              </Link>
            );
          })}
        </div>

        {/* Ô tìm kiếm */}
        <form method="GET" action="/san-pham" className="flex items-center">
          {currentCategory !== 'all' && (
            <input type="hidden" name="category" value={currentCategory} />
          )}
          <input
            type="text"
            name="q"
            defaultValue={q || ''}
            placeholder="Tìm theo tên sản phẩm…"
            className="bg-transparent border-b border-stone-300 px-2 py-1.5 text-sm text-ink placeholder:text-ink-mute focus:outline-none focus:border-ink w-48 sm:w-64"
          />
          <button
            type="submit"
            className="ml-2 text-xs uppercase tracking-widest font-medium text-ink hover:text-vermilion"
          >
            Tìm
          </button>
        </form>
      </div>

      {/* Lưới sản phẩm */}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="p-16 border border-dashed border-stone-300 text-center bg-paper-warm/40 my-8">
          <p className="font-serif-jp text-xl text-ink mb-2">
            Không tìm thấy sản phẩm nào phù hợp
          </p>
          <p className="text-sm text-ink-mute">
            Bạn hãy thử tìm với từ khoá khác hoặc xem tất cả danh mục.
          </p>
          <Link
            href="/san-pham"
            className="inline-block mt-6 px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest"
          >
            Quay lại danh sách
          </Link>
        </div>
      )}
    </div>
  );
}
