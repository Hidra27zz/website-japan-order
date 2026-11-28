import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatDate } from '@/lib/utils';
import { BatchStatusBadge } from './BatchStatusBadge';
import { CountdownTimer } from './CountdownTimer';
import type { OrderBatch } from '@/types';

interface BatchCardProps {
  batch: OrderBatch;
  productCount?: number;
}

export function BatchCard({ batch, productCount = 0 }: BatchCardProps) {
  const cover =
    batch.cover_image ||
    'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="border border-stone-200 bg-paper transition-all hover:border-ink flex flex-col justify-between">
      <div>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-paper-warm border-b border-stone-200">
          <Image
            src={cover}
            alt={batch.title}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute top-4 left-4">
            <BatchStatusBadge status={batch.status} />
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-mute mb-3">
            <span>Mở: {formatDate(batch.open_at)}</span>
            {batch.status === 'open' && (
              <CountdownTimer targetDate={batch.close_at} label="Chốt:" />
            )}
          </div>

          <h3 className="font-serif-jp text-2xl text-ink font-medium leading-snug mb-3">
            {batch.title}
          </h3>

          {batch.description && (
            <p className="text-ink-soft text-sm leading-relaxed line-clamp-2 mb-6">
              {batch.description}
            </p>
          )}
        </div>
      </div>

      <div className="p-6 md:p-8 pt-0">
        <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
          <span className="text-xs text-ink-mute tracking-wider uppercase">
            {productCount > 0
              ? `${productCount} sản phẩm trong đợt`
              : 'Dự kiến về: ' + formatDate(batch.expected_arrival)}
          </span>

          <Link
            href={`/dot-order/${batch.slug}`}
            className="inline-flex items-center text-xs uppercase tracking-widest font-semibold text-ink hover:text-vermilion transition-colors"
          >
            Xem đợt gom →
          </Link>
        </div>
      </div>
    </div>
  );
}
