'use client';

import React, { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * CardContainer & CardBody — Aceternity UI inspired subtle 3D perspective tilt
 * for featured luxury fleet cards on desktop. Automatically degrades gracefully on touch.
 */
export function CardContainer({
  children,
  className,
  enabled = true,
  maxTilt = 6,
}: {
  children: React.ReactNode;
  className?: string;
  enabled?: boolean;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('perspective(1100px) rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState<{ x: number; y: number } | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;
    setTransform(
      `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`
    );
    setGlare({ x: px * 100, y: py * 100 });
  };

  const handleLeave = () => {
    setTransform('perspective(1100px) rotateX(0deg) rotateY(0deg)');
    setGlare(null);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn('relative h-full [transform-style:preserve-3d]', className)}
    >
      <div
        className="relative h-full transition-transform duration-200 ease-out will-change-transform"
        style={{ transform }}
      >
        {children}
        {enabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: glare ? 1 : 0,
              background: glare
                ? `radial-gradient(280px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.22), transparent 65%)`
                : 'none',
            }}
          />
        )}
      </div>
    </div>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('relative h-full w-full', className)}>{children}</div>;
}
