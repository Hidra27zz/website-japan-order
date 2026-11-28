import React from 'react';
import { cn } from '@/lib/utils';

interface HankoStampProps {
  text?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function HankoStamp({
  text = '日本',
  className,
  size = 'md',
}: HankoStampProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-16 w-16 text-lg',
  };

  return (
    <div
      className={cn(
        'inline-flex rotate-[-3deg] items-center justify-center border-2 border-vermilion bg-vermilion text-paper font-serif-jp tracking-widest font-semibold select-none shadow-xs',
        sizeClasses[size],
        className
      )}
      title="Con dấu chứng thực Nhật Bản"
    >
      <span className="p-0.5 border border-paper/40 flex items-center justify-center w-[85%] h-[85%]">
        {text}
      </span>
    </div>
  );
}
