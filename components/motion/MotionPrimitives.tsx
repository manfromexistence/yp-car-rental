'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { cn } from '@/lib/utils';

/**
 * BlurText — smooth word-by-word blur & vertical reveal matching React Bits style.
 */
export function BlurText({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={cn('inline-flex flex-wrap gap-x-[0.26em] gap-y-0', className)}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(8px)', y: 14 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.45,
            delay: delay + idx * 0.055,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block will-change-transform"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * NumberTicker — smooth animated counter triggered when scrolled into view.
 */
export function NumberTicker({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 900,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    if (!inView) return;
    const startVal = prevValueRef.current === value ? 0 : prevValueRef.current;
    prevValueRef.current = value;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(startVal + (value - startVal) * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, inView, duration]);

  const formatted = display.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * SpotlightCard — crisp surface card with subtle radial cursor-follow highlight.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(29, 91, 255, 0.11)',
}: {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setPos(null)}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white transition-all duration-200 hover:border-[#C7D7FE] hover:shadow-[0_12px_36px_rgba(11,31,75,0.08)]',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos ? 1 : 0,
          background: pos
            ? `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`
            : 'none',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * InfiniteMarquee — seamless horizontal ticker that pauses on hover and honors reduced-motion.
 */
export function InfiniteMarquee({
  children,
  durationSec = 32,
  className,
  reverse = false,
}: {
  children: React.ReactNode;
  durationSec?: number;
  className?: string;
  reverse?: boolean;
}) {
  return (
    <div
      className={cn(
        'group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]',
        className
      )}
    >
      <div
        className={cn(
          'flex min-w-full shrink-0 items-center justify-around gap-8 pr-8 group-hover:[animation-play-state:paused]',
          reverse ? 'animate-[yp-marquee-reverse_var(--dur)_linear_infinite]' : 'animate-[yp-marquee_var(--dur)_linear_infinite]'
        )}
        style={{ '--dur': `${durationSec}s` } as React.CSSProperties}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'flex min-w-full shrink-0 items-center justify-around gap-8 pr-8 group-hover:[animation-play-state:paused]',
          reverse ? 'animate-[yp-marquee-reverse_var(--dur)_linear_infinite]' : 'animate-[yp-marquee_var(--dur)_linear_infinite]'
        )}
        style={{ '--dur': `${durationSec}s` } as React.CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
