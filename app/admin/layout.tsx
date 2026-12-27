import type { ReactNode } from "react";
import type { Metadata } from "next";

import { Toaster } from "@admin3/components/ui/toast";
import { TooltipProvider } from "@admin3/components/ui/tooltip";
import { fontVars } from "@admin3/lib/fonts/registry";
import { PREFERENCE_DEFAULTS } from "@admin3/lib/preferences/preferences-config";
import { ThemeBootScript } from "@admin3/scripts/theme-boot";
import { PreferencesStoreProvider } from "@admin3/stores/preferences/preferences-provider";

import { AdminShell } from "./_components/admin-shell";
import "@/app/admin3/globals.css";

export const metadata: Metadata = {
  title: "YP Auto Rental — Admin",
  description:
    "YP Auto Rental Studio Admin for Miami operations: revenue overview, bookings, fleet, customers, staff, GPS tracking, contracts and reports.",
};

export default async function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Admin access is temporarily open without authentication (see lib/rental-access.ts).
  const {
    theme_mode,
    theme_preset,
    content_layout,
    navbar_style,
    sidebar_variant,
    sidebar_collapsible,
    font,
  } = PREFERENCE_DEFAULTS;

  return (
    <div
      className={`${fontVars} yp-admin-root min-h-screen antialiased`}
      data-theme-mode={theme_mode}
      data-theme-preset={theme_preset}
      data-content-layout={content_layout}
      data-navbar-style={navbar_style}
      data-sidebar-variant={sidebar_variant}
      data-sidebar-collapsible={sidebar_collapsible}
      data-font={font}
    >
      <ThemeBootScript />
      <TooltipProvider>
        <PreferencesStoreProvider initialValues={PREFERENCE_DEFAULTS}>
          <AdminShell>{children}</AdminShell>
          <Toaster />
        </PreferencesStoreProvider>
      </TooltipProvider>
    </div>
  );
}
