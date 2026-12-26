'use client';

import React, { useState } from 'react';
import { CarFront } from 'lucide-react';
import { cn } from '@/lib/utils';

export function VehicleImage({
  src,
  alt,
  category,
  className,
  imgClassName,
  priority = false,
}: {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2F9] via-[#E2E8F4] to-[#D6E1F3] px-3 text-center',
          className
        )}
      >
        <CarFront className="h-8 w-8 text-[#0B1F4B]/65" strokeWidth={1.6} />
        <span className="mt-1.5 text-xs font-semibold text-[#0B1F4B]/80 line-clamp-1">
          {alt}
        </span>
        {category && (
          <span className="text-[10px] font-medium text-[#64748B]">{category}</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-[#EEF2F6]', className)}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#EEF2F6] via-[#F8FAFC] to-[#EEF2F6]"
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          'h-full w-full object-cover object-center transition-all duration-500 ease-out',
          loaded ? 'opacity-100 blur-0 scale-100' : 'opacity-0 blur-sm scale-[1.02]',
          imgClassName
        )}
      />
    </div>
  );
}
