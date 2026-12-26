'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'navy';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
          variant === 'primary' &&
            'bg-[#1D5BFF] text-white shadow-sm shadow-[#1D5BFF]/20 hover:bg-[#1648D6]',
          variant === 'navy' && 'bg-[#0B1F4B] text-white hover:bg-[#122D69]',
          variant === 'secondary' &&
            'bg-[#EBF1FF] text-[#1D5BFF] hover:bg-[#DCE7FF]',
          variant === 'outline' &&
            'border border-[#E6ECF5] bg-white text-[#0F172A] hover:bg-[#F5F7FB]',
          variant === 'ghost' && 'bg-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
          variant === 'danger' && 'bg-[#EF4444] text-white hover:bg-[#DC2626]',
          size === 'sm' && 'h-9 px-3 text-xs',
          size === 'md' && 'h-11 px-4 text-sm',
          size === 'lg' && 'h-12 px-5 text-sm',
          size === 'icon' && 'h-10 w-10 p-0',
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_2px_10px_rgba(11,31,75,0.04)]',
        className
      )}
      {...props}
    />
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'h-11 w-full rounded-xl border border-[#E6ECF5] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus-visible:border-[#1D5BFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF]/15 disabled:cursor-not-allowed disabled:bg-slate-50',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('text-xs font-semibold text-[#334155]', className)}
      {...props}
    />
  );
}

export function Switch({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF] focus-visible:ring-offset-2',
        checked ? 'bg-[#1D5BFF]' : 'bg-slate-300'
      )}
    >
      <span
        className={cn(
          'inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
        )}
      />
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.button
            type="button"
            aria-label="Close modal backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0B1F4B]/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.85 }}
            className={cn(
              'relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-[#E6ECF5] bg-white p-5 shadow-2xl sm:rounded-2xl',
              maxWidth
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#0F172A]">{title}</h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-[#F5F7FB] hover:text-[#0F172A]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
