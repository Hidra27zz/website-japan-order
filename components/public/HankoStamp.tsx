import React from 'react';
import { cn } from '@/lib/utils';

interface HankoStampProps {
  text?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function HankoStamp({
  text = 'MISE',
  className,
  size = 'md',
}: HankoStampProps) {
  const sizeClasses = {
    sm: 'h-8 px-2 text-[10px]',
    md: 'h-11 px-3 text-xs',
    lg: 'h-14 px-4 text-sm',
  };

  return (
    <div
      className={cn(
        'inline-flex rotate-[-2deg] items-center justify-center border-2 border-vermilion bg-vermilion text-paper font-sans tracking-widest font-bold select-none shadow-xs rounded-none',
        sizeClasses[size],
        className
      )}
      title="Tem chứng nhận chính hãng"
    >
      <span className="p-0.5 border border-paper/40 flex items-center justify-center w-full h-[85%] whitespace-nowrap">
        {text}
      </span>
    </div>
  );
}
