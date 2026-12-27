"use client";

import React, { useSyncExternalStore } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { YpAppEntry } from "@/components/shell/YpAppEntry";

const emptySubscribe = () => () => {};

/** Desktop (>=768px) gets the MONO landing page; mobile and Tauri keep the YP app UI. */
export function HomeEntry({ mono }: { mono: React.ReactNode }) {
  const isMobile = useIsMobile();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isTauri =
    mounted &&
    typeof window !== "undefined" &&
    ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);
  const search = useSyncExternalStore(
    emptySubscribe,
    () => (typeof window === "undefined" ? "" : window.location.search),
    () => "",
  );
  const params = new URLSearchParams(search);
  const wantsAppMode =
    params.get("autostart") === "1" || params.has("role") || params.get("view") === "frame";

  if (isMobile || isTauri || wantsAppMode) {
    return <YpAppEntry />;
  }
  return <>{mono}</>;
}
