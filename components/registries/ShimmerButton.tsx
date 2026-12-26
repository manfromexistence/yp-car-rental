'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface ShimmerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'navy' | 'white';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * ShimmerButton — Magic UI inspired CTA button with a sleek diagonal light sweep
 * on idle/hover while keeping high contrast and crisp focus states.
 */
export const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      className,
      children,
      variant = 'primary',
      size = 'lg',
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'group relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-xl font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985]',
          variant === 'primary' &&
            'bg-gradient-to-r from-[#1D5BFF] via-[#2563EB] to-[#1648D6] text-white shadow-[0_10px_28px_rgba(29,91,255,0.32)] hover:shadow-[0_12px_34px_rgba(29,91,255,0.45)]',
          variant === 'navy' &&
            'bg-gradient-to-r from-[#0B1F4B] to-[#122D69] text-white shadow-[0_10px_26px_rgba(11,31,75,0.28)] hover:brightness-110',
          variant === 'white' &&
            'bg-white text-[#0B1F4B] shadow-[0_8px_24px_rgba(4,10,28,0.22)] hover:bg-slate-50',
          size === 'sm' && 'h-9 px-3.5 text-xs',
          size === 'md' && 'h-11 px-4 text-sm',
          size === 'lg' && 'h-12 px-5 text-sm',
          className
        )}
        {...props}
      >
        {/* Subtle shimmer sweep */}
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 w-1/2 animate-[yp-shimmer_3.8s_ease-in-out_infinite]',
            variant === 'white'
              ? 'bg-gradient-to-r from-transparent via-[#1D5BFF]/15 to-transparent'
              : 'bg-gradient-to-r from-transparent via-white/25 to-transparent'
          )}
        />
        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </button>
    );
  }
);
ShimmerButton.displayName = 'ShimmerButton';
