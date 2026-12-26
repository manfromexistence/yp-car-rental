'use client';

import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * BentoGrid & BentoGridItem — Aceternity UI inspired responsive bento layout
 * supporting rich visual header previews (live GPS pulse, contract signature, check-in badge).
 */
export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-5 md:grid-cols-3 md:auto-rows-[minmax(200px,auto)]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  title,
  description,
  header,
  icon,
  delay = 0,
  dark = false,
}: {
  className?: string;
  title: React.ReactNode;
  description: React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  delay?: number;
  dark?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-all duration-200',
        dark
          ? 'border-white/10 bg-gradient-to-br from-[#0B1F4B] via-[#102A63] to-[#122D69] text-white shadow-[0_18px_50px_rgba(11,31,75,0.22)] hover:border-[#38BDF8]/40'
          : 'border-[#E6ECF5] bg-white text-[#0F172A] shadow-[0_2px_12px_rgba(11,31,75,0.04)] hover:border-[#C7D7FE] hover:shadow-[0_14px_38px_rgba(11,31,75,0.09)]',
        className
      )}
    >
      {header && <div className="mb-5">{header}</div>}
      <div className="transition-transform duration-200 group-hover:translate-x-0.5">
        {icon && <div className="mb-3">{icon}</div>}
        <h3
          className={cn(
            'text-lg font-extrabold tracking-tight',
            dark ? 'text-white text-2xl' : 'text-[#0B1F4B]'
          )}
        >
          {title}
        </h3>
        <div
          className={cn(
            'mt-1.5 text-sm leading-relaxed',
            dark ? 'text-slate-300' : 'text-[#64748B]'
          )}
        >
          {description}
        </div>
      </div>
    </motion.div>
  );
}
