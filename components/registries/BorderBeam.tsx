'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * BorderBeam — Magic UI inspired animated conic light beam tracing the perimeter
 * of active cards such as the Quick Booking Widget and featured luxury vehicles.
 */
export function BorderBeam({
  className,
  colorFrom = '#1D5BFF',
  colorVia = '#38BDF8',
  colorTo = 'transparent',
  durationSec = 7,
  borderWidth = 1.5,
  roundedClass = 'rounded-3xl',
}: {
  className?: string;
  colorFrom?: string;
  colorVia?: string;
  colorTo?: string;
  durationSec?: number;
  borderWidth?: number;
  roundedClass?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 z-20 overflow-hidden',
        roundedClass,
        className
      )}
      style={{
        padding: borderWidth,
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <div
        className="absolute left-1/2 top-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[yp-border-beam_var(--beam-dur)_linear_infinite] will-change-transform"
        style={
          {
            '--beam-dur': `${durationSec}s`,
            background: `conic-gradient(from 0deg, ${colorTo} 0deg, ${colorTo} 250deg, ${colorFrom} 295deg, ${colorVia} 332deg, ${colorTo} 360deg)`,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
