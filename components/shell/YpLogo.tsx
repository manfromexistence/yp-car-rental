'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/** Official YP Auto Rental cutout logo (dark navy for light surfaces, white for dark surfaces). */
export function YpLogo({
  variant = 'dark',
  size = 'md',
  stacked = false,
  className,
}: {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  stacked?: boolean;
  className?: string;
}) {
  const isLight = variant === 'light';

  return (
    // The supplied logo is already a stacked lockup; `stacked` is kept for API compatibility.
    <span
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center',
        stacked && 'text-center',
        className
      )}
    >
      <img
        src={isLight ? '/images/yp-logo-white.png' : '/images/yp-logo.png'}
        alt="YP Auto Rental"
        width={243}
        height={126}
        className={cn(
          'w-auto object-contain',
          size === 'sm' && 'h-10',
          size === 'md' && 'h-12',
          size === 'lg' && 'h-24'
        )}
      />
    </span>
  );
}
