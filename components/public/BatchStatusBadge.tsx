import React from 'react';
import { cn } from '@/lib/utils';
import { BATCH_STATUS_LABELS } from '@/lib/constants';
import type { BatchStatus } from '@/types';

interface BatchStatusBadgeProps {
  status: BatchStatus;
  className?: string;
}

export function BatchStatusBadge({ status, className }: BatchStatusBadgeProps) {
  const config = BATCH_STATUS_LABELS[status] || {
    label: status,
    color: 'bg-stone-200 text-stone-700',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 text-xs uppercase tracking-widest font-medium rounded-none border border-stone-200',
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  );
}
