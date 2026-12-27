"use client";

import * as React from "react";
import { SidebarInset, SidebarProvider } from "@admin3/components/ui/sidebar";
import { PREFERENCE_DEFAULTS } from "@admin3/lib/preferences/preferences-config";

import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider
      defaultOpen
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 64)",
        } as React.CSSProperties
      }
    >
      <AdminSidebar
        variant={PREFERENCE_DEFAULTS.sidebar_variant}
        collapsible={PREFERENCE_DEFAULTS.sidebar_collapsible}
      />
      <SidebarInset className="min-w-0 overflow-x-clip">
        <AdminHeader />
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
