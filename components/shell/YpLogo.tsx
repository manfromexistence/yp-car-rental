'use client';

import React from 'react';
import { cn } from '@/lib/utils';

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
    <div
      className={cn(
        'inline-flex shrink-0 select-none items-center',
        stacked ? 'flex-col gap-0.5 text-center' : 'flex-row gap-2',
        className
      )}
    >
      <div className="relative flex flex-col items-center leading-none">
        <span
          aria-hidden="true"
          className={cn(
            'block h-[3px] w-full rounded-full bg-gradient-to-r from-transparent via-[#F59E0B] to-[#F59E0B]',
            size === 'sm' ? 'mb-0.5 w-7' : size === 'lg' ? 'mb-1 w-20' : 'mb-0.5 w-10'
          )}
        />
        <span
          className={cn(
            'font-extrabold italic tracking-[-0.06em] leading-none',
            isLight ? 'text-white' : 'text-[#0B1F4B]',
            size === 'sm' && 'text-lg',
            size === 'md' && 'text-2xl',
            size === 'lg' && 'text-5xl'
          )}
        >
          YP
        </span>
      </div>
      <span
        className={cn(
          'whitespace-nowrap font-extrabold uppercase tracking-[0.06em] leading-none',
          isLight ? 'text-white' : 'text-[#0B1F4B]',
          size === 'sm' && 'text-[11px]',
          size === 'md' && 'text-[12px]',
          size === 'lg' && 'text-base tracking-[0.14em]'
        )}
      >
        AUTO RENTAL
      </span>
    </div>
  );
}
