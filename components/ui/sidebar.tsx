'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarContextValue {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  toggle: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  collapsed: false,
  setCollapsed: () => {},
  toggle: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export function SidebarProvider({
  children,
  defaultCollapsed = false,
}: {
  children: React.ReactNode;
  defaultCollapsed?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const toggle = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  // Keyboard shortcut: Cmd+B / Ctrl+B collapses/expands sidebar rail
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle]);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, toggle }}>
      <div className="flex min-h-screen w-full bg-[#F5F7FB]">{children}</div>
    </SidebarContext.Provider>
  );
}

export function Sidebar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { collapsed } = useSidebar();
  return (
    <aside
      data-collapsed={collapsed ? 'true' : 'false'}
      className={cn(
        'sticky top-0 z-30 flex max-md:hidden h-screen shrink-0 flex-col border-r border-[#E6ECF5] bg-white transition-[width] duration-200 ease-out',
        collapsed ? 'w-[68px]' : 'w-[248px]',
        className
      )}
    >
      {children}
    </aside>
  );
}

export function SidebarHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex h-15 shrink-0 items-center justify-between border-b border-[#E6ECF5] px-3.5',
        className
      )}
    >
      {children}
    </div>
  );
}

export function SidebarContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex-1 overflow-y-auto px-2.5 py-3 space-y-4', className)}>
      {children}
    </div>
  );
}

export function SidebarGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const { collapsed } = useSidebar();
  return (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]">
          {label}
        </p>
      )}
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

export function SidebarMenuButton({
  icon: Icon,
  label,
  active = false,
  badge,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  badge?: string | number;
  onClick: () => void;
}) {
  const { collapsed } = useSidebar();
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        'group relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-semibold transition-all duration-150',
        collapsed && 'justify-center px-0',
        active
          ? 'bg-[#EBF1FF] text-[#1D5BFF]'
          : 'text-[#475569] hover:bg-[#F5F7FB] hover:text-[#0F172A]'
      )}
    >
      <Icon
        className={cn(
          'h-4 w-4 shrink-0',
          active ? 'text-[#1D5BFF]' : 'text-[#64748B] group-hover:text-[#0F172A]'
        )}
      />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {badge !== undefined && (
            <span
              className={cn(
                'shrink-0 text-[10px] font-bold tabular-nums',
                active ? 'text-[#1D5BFF]' : 'text-[#94A3B8]'
              )}
            >
              {badge}
            </span>
          )}
        </>
      )}
    </button>
  );
}

export function SidebarFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('shrink-0 border-t border-[#E6ECF5] p-2.5', className)}>
      {children}
    </div>
  );
}

export function SidebarTrigger({ className }: { className?: string }) {
  const { collapsed, toggle } = useSidebar();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      title="Toggle sidebar (⌘B)"
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6ECF5] bg-white text-[#475569] transition-colors hover:bg-[#F5F7FB] hover:text-[#0F172A]',
        className
      )}
    >
      {collapsed ? (
        <PanelLeftOpen className="h-4 w-4" />
      ) : (
        <PanelLeftClose className="h-4 w-4" />
      )}
    </button>
  );
}

export function SidebarInset({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn('flex min-w-0 flex-1 flex-col', className)}>{children}</div>;
}
