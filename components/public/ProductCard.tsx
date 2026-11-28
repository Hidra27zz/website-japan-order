import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatVND } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  priceVnd?: number | null;
  priceJpy?: number | null;
}

export function ProductCard({ product, priceVnd }: ProductCardProps) {
  const displayImage =
    product.images?.[0] ||
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80';

  return (
    <Link
      href={`/san-pham/${product.slug}`}
      className="group block bg-paper border border-stone-200 transition-all duration-300 hover:border-ink hover:-translate-y-1"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-warm border-b border-stone-200">
        <Image
          src={displayImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.is_featured && (
          <div className="absolute top-3 left-3 bg-paper px-2 py-1 text-[11px] font-medium tracking-widest uppercase border border-stone-200 text-ink">
            Gợi ý
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col justify-between min-h-[170px]">
        <div>
          <div className="flex items-center justify-between text-xs text-ink-mute mb-2">
            <span className="uppercase tracking-widest">
              {product.category}
            </span>
            <span>{product.origin || 'Nhật Bản'}</span>
          </div>

          <h3 className="font-serif-jp text-lg text-ink font-medium leading-snug line-clamp-2 group-hover:text-vermilion transition-colors">
            {product.name}
          </h3>

          {product.name_jp && (
            <p className="text-xs text-ink-mute mt-1 line-clamp-1 italic font-light">
              {product.name_jp}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
          <span className="text-xs text-ink-mute uppercase tracking-wider">
            {priceVnd ? 'Giá theo đợt' : 'Tham khảo'}
          </span>
          <span className="font-serif-jp text-base font-semibold text-ink">
            {priceVnd ? formatVND(priceVnd) : 'Xem chi tiết'}
          </span>
        </div>
      </div>
    </Link>
  );
}
