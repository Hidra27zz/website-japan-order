import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  number: string;
  label: string;
  title: string;
  subtitle?: string;
  className?: string;
  centered?: boolean;
}

export function SectionHeading({
  number,
  label,
  title,
  subtitle,
  className,
  centered = false,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-12 md:mb-16',
        centered ? 'text-center max-w-2xl mx-auto' : 'max-w-3xl',
        className
      )}
    >
      <div
        className={cn(
          'flex items-center gap-4 mb-4',
          centered && 'justify-center'
        )}
      >
        <span className="font-serif-jp text-xl md:text-2xl text-vermilion font-medium">
          {number}
        </span>
        <div className="h-[1px] w-12 bg-stone-300" />
        <span className="label-caps text-ink-mute">{label}</span>
      </div>
      <h2 className="font-serif-jp text-3xl md:text-4xl text-ink font-medium leading-tight mb-3">
        {title}
      </h2>
      {subtitle && (
        <p className="text-ink-soft text-base md:text-lg leading-relaxed font-light">
          {subtitle}
        </p>
      )}
    </div>
  );
}
