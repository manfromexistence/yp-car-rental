'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * AuroraBackground — React Bits inspired animated dark-navy mesh/beams backdrop
 * for the desktop marketing hero, mobile preview stage, and splash screen.
 */
export function AuroraBackground({
  className,
  intensity = 'medium',
}: {
  className?: string;
  intensity?: 'subtle' | 'medium' | 'vivid';
}) {
  const opacityClass =
    intensity === 'vivid'
      ? 'opacity-90'
      : intensity === 'subtle'
      ? 'opacity-45'
      : 'opacity-70';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        opacityClass,
        className
      )}
    >
      {/* Primary cobalt aurora ribbon */}
      <div
        className="absolute -left-1/4 -top-1/3 h-[90%] w-[85%] rounded-full bg-[radial-gradient(circle_at_center,rgba(29,91,255,0.58)_0%,rgba(29,91,255,0.16)_42%,transparent_72%)] blur-3xl will-change-transform animate-[yp-aurora-a_16s_ease-in-out_infinite]"
      />
      {/* Secondary sapphire-cyan beam */}
      <div
        className="absolute -bottom-1/3 -right-1/4 h-[85%] w-[80%] rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.34)_0%,rgba(18,45,105,0.35)_45%,transparent_75%)] blur-3xl will-change-transform animate-[yp-aurora-b_20s_ease-in-out_infinite]"
      />
      {/* Subtle angled light streaks */}
      <div
        className="absolute inset-0 bg-[linear-gradient(115deg,transparent_22%,rgba(29,91,255,0.12)_38%,transparent_52%,rgba(125,211,252,0.08)_68%,transparent_80%)]"
      />
      {/* Crisp micro dot grid texture */}
      <div
        className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_82%)]"
      />
    </div>
  );
}
