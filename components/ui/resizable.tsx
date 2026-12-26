'use client';

import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

type Orientation = 'horizontal' | 'vertical';

interface ResizableContextValue {
  orientation: Orientation;
  ratio: number; // percentage for first panel (0-100)
  setRatio: (val: number) => void;
  minFirst: number;
  minSecond: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const ResizableContext = createContext<ResizableContextValue | null>(null);

function parsePercent(val: string | number | undefined, fallback: number): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const num = parseFloat(val.replace('%', ''));
    if (!Number.isNaN(num)) return num;
  }
  return fallback;
}

export function ResizablePanelGroup({
  className,
  orientation = 'horizontal',
  children,
}: {
  className?: string;
  orientation?: Orientation;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const panels = React.Children.toArray(children).filter(
    (child) => React.isValidElement(child) && child.type === ResizablePanel
  ) as React.ReactElement<{ defaultSize?: string | number; minSize?: string | number }>[];

  const initialFirst = parsePercent(panels[0]?.props.defaultSize, 52);
  const minFirst = parsePercent(panels[0]?.props.minSize, 25);
  const minSecond = parsePercent(panels[1]?.props.minSize, 25);

  const [ratio, setRatioState] = useState(initialFirst);

  const setRatio = useCallback(
    (next: number) => {
      const clamped = Math.max(minFirst, Math.min(100 - minSecond, next));
      setRatioState(clamped);
    },
    [minFirst, minSecond]
  );

  // Tag panel indices purely without mutable variables inside render
  const childArray = React.Children.toArray(children);
  const enhancedChildren = childArray.map((child, idx) => {
    if (React.isValidElement(child) && child.type === ResizablePanel) {
      const current = childArray
        .slice(0, idx)
        .filter((c) => React.isValidElement(c) && c.type === ResizablePanel).length;
      return React.cloneElement(child as React.ReactElement<{ _panelIndex?: number }>, {
        _panelIndex: current,
      });
    }
    return child;
  });

  return (
    <ResizableContext.Provider
      value={{ orientation, ratio, setRatio, minFirst, minSecond, containerRef }}
    >
      <div
        ref={containerRef}
        className={cn(
          'flex h-full w-full overflow-hidden',
          orientation === 'vertical' ? 'flex-col' : 'flex-row',
          className
        )}
      >
        {enhancedChildren}
      </div>
    </ResizableContext.Provider>
  );
}

export function ResizablePanel({
  className,
  children,
  _panelIndex = 0,
}: {
  className?: string;
  defaultSize?: string | number;
  minSize?: string | number;
  children: React.ReactNode;
  _panelIndex?: number;
}) {
  const ctx = useContext(ResizableContext);
  const size = ctx ? (_panelIndex === 0 ? ctx.ratio : 100 - ctx.ratio) : 50;

  return (
    <div
      className={cn('min-h-0 min-w-0 overflow-hidden', className)}
      style={{ flexBasis: `${size}%`, flexGrow: 0, flexShrink: 0 }}
    >
      {children}
    </div>
  );
}

export function ResizableHandle({
  withHandle = true,
  className,
}: {
  withHandle?: boolean;
  className?: string;
}) {
  const ctx = useContext(ResizableContext);
  const [dragging, setDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ctx || !ctx.containerRef.current) return;
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDragging(true);

    const rect = ctx.containerRef.current.getBoundingClientRect();

    const onMove = (ev: PointerEvent) => {
      if (ctx.orientation === 'horizontal') {
        const pct = ((ev.clientX - rect.left) / rect.width) * 100;
        ctx.setRatio(pct);
      } else {
        const pct = ((ev.clientY - rect.top) / rect.height) * 100;
        ctx.setRatio(pct);
      }
    };

    const onUp = () => {
      setDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!ctx) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      ctx.setRatio(ctx.ratio - 3);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      ctx.setRatio(ctx.ratio + 3);
    }
  };

  const isHorizontal = ctx?.orientation !== 'vertical';

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
      aria-label="Resize panel"
      aria-valuenow={Math.round(ctx?.ratio ?? 50)}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      className={cn(
        'relative flex shrink-0 select-none items-center justify-center bg-transparent transition-colors hover:bg-[#EBF1FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5BFF]',
        isHorizontal ? 'w-2.5 cursor-col-resize' : 'h-2.5 cursor-row-resize',
        dragging && 'bg-[#EBF1FF]',
        className
      )}
    >
      <div
        className={cn(
          'bg-[#E6ECF5] transition-colors',
          isHorizontal ? 'h-full w-px' : 'h-px w-full',
          dragging && 'bg-[#1D5BFF]'
        )}
      />
      {withHandle && (
        <div
          className={cn(
            'absolute z-10 flex items-center justify-center rounded-md border border-[#E6ECF5] bg-white text-[#64748B] shadow-xs',
            isHorizontal ? 'h-8 w-4' : 'h-4 w-8 rotate-90',
            dragging && 'border-[#1D5BFF] text-[#1D5BFF]'
          )}
        >
          <GripVertical className="h-3 w-3" />
        </div>
      )}
    </div>
  );
}
