import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatVND } from '@/lib/utils';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  priceVnd?: number | null;
  priceJpy?: number | null;
  priority?: boolean;
}

export function ProductCard({ product, priceVnd, priority = false }: ProductCardProps) {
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
          priority={priority}
          sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.is_featured && (
          <div className="absolute top-3 left-3 bg-paper px-2 py-1 text-[11px] font-medium tracking-widest uppercase border border-stone-200 text-ink">
            Gợi ý
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col justify-between min-h-[150px] sm:min-h-[170px]">
        <div>
          <div className="flex items-center justify-between text-xs text-ink-mute mb-2">
            <span className="uppercase tracking-widest truncate max-w-[100px]">
              {product.category}
            </span>
            <span className="shrink-0">{product.origin || 'Nhật Bản'}</span>
          </div>

          <h3 className="text-sm sm:text-base text-ink font-semibold leading-snug line-clamp-2 group-hover:text-vermilion transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="mt-3 sm:mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          <span className="text-xs text-ink-mute uppercase tracking-wider shrink-0">
            {priceVnd ? 'Giá theo đợt' : 'Tham khảo'}
          </span>
          <span className="font-serif-jp text-sm sm:text-base font-semibold text-ink text-right">
            {priceVnd ? formatVND(priceVnd) : 'Xem chi tiết'}
          </span>
        </div>
      </div>
    </Link>
  );
}
