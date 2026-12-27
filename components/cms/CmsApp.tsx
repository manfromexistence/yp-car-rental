"use client";

import * as React from "react";
import Link from "next/link";
import { Toaster, toast } from "sonner";
import {
  ArrowUpRight,
  Eye,
  Monitor,
  Pencil,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
} from "lucide-react";

import { useCmsStore } from "@/store/cms-store";
import { cn } from "@/lib/utils";
import { CmsSidebar } from "./CmsSidebar";

type ViewportId = "desktop" | "tablet" | "mobile";

const VIEWPORTS: Array<{
  id: ViewportId;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "desktop", label: "Desktop (1440px)", short: "1440px", icon: Monitor },
  { id: "tablet", label: "Tablet (768px)", short: "768px", icon: Tablet },
  { id: "mobile", label: "Mobile (390px)", short: "390px", icon: Smartphone },
];

const DEVICE_WIDTHS: Record<ViewportId, number> = {
  desktop: 1440,
  tablet: 768,
  mobile: 390,
};

export function CmsApp() {
  const [mounted, setMounted] = React.useState(false);
  const data = useCmsStore((s) => s.data);
  const activeSectionId = useCmsStore((s) => s.activeSectionId);
  const publishedAt = useCmsStore((s) => s.publishedAt);
  const setActiveSection = useCmsStore((s) => s.setActiveSection);
  const publish = useCmsStore((s) => s.publish);
  const resetData = useCmsStore((s) => s.resetData);

  const [editMode, setEditMode] = React.useState(true);
  const [viewport, setViewport] = React.useState<ViewportId>("desktop");
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const previewReadyRef = React.useRef(false);
  const paneRef = React.useRef<HTMLDivElement | null>(null);
  const [pane, setPane] = React.useState({ width: 0, height: 0 });

  const activeViewport =
    VIEWPORTS.find((item) => item.id === viewport) ?? VIEWPORTS[0];

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Track the preview pane so device frames can scale-to-fit like real CMS tools.
  React.useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    const update = () =>
      setPane({ width: el.clientWidth, height: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mounted]);

  // The preview iframe always lays out at the REAL device width (1440 / 768 /
  // 390px) and is then zoomed to fit the available pane, exactly like a
  // desktop user would see the site in a 1440px browser window.
  const deviceWidth = DEVICE_WIDTHS[viewport] ?? 1440;
  const panePad = 24;
  const availableWidth = Math.max(0, pane.width - panePad * 2);
  const availableHeight = Math.max(0, pane.height - panePad * 2);
  const zoom = pane.width > 0 ? Math.min(1, availableWidth / deviceWidth) : 1;
  const frameWidth = Math.round(deviceWidth * zoom);
  const frameHeight = availableHeight;
  const innerHeight = zoom > 0 ? Math.round(frameHeight / zoom) : frameHeight;
  const zoomPct = Math.max(1, Math.round(zoom * 100));

  const sendToPreview = React.useCallback((message: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(message, window.location.origin);
  }, []);

  const sendInit = React.useCallback(() => {
    const state = useCmsStore.getState();
    sendToPreview({
      type: "yp-cms-init",
      data: state.data,
      editMode,
      activeSectionId: state.activeSectionId,
    });
  }, [editMode, sendToPreview]);

  // Preview → Parent messages
  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;
      const message = event.data as Record<string, unknown> | null;
      if (!message || typeof message !== "object") return;

      if (message.type === "yp-cms-preview-ready") {
        previewReadyRef.current = true;
        sendInit();
      } else if (
        message.type === "yp-cms-select" &&
        typeof message.sectionId === "string"
      ) {
        const sectionId = message.sectionId;
        if (sectionId === "global") return;
        setActiveSection(sectionId);
        window.requestAnimationFrame(() => {
          document
            .querySelector(`[data-cms-nav="${sectionId}"]`)
            ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [sendInit, setActiveSection]);

  // Parent → Preview live sync on every keystroke.
  React.useEffect(() => {
    if (!previewReadyRef.current) return;
    sendToPreview({ type: "yp-cms-data", data });
  }, [data, sendToPreview]);

  React.useEffect(() => {
    if (!previewReadyRef.current) return;
    sendToPreview({ type: "yp-cms-mode", editMode });
  }, [editMode, sendToPreview]);

  React.useEffect(() => {
    if (!previewReadyRef.current) return;
    sendToPreview({ type: "yp-cms-active", sectionId: activeSectionId });
  }, [activeSectionId, sendToPreview]);

  const handleSelectSection = (sectionId: string) => {
    setActiveSection(sectionId);
    sendToPreview({ type: "yp-cms-scroll", sectionId });
  };

  const handlePublish = () => {
    publish();
    sendToPreview({
      type: "yp-cms-data",
      data: useCmsStore.getState().data,
    });
    toast.success("Published to live site", {
      description: "Your changes are saved and active on / right now.",
    });
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all CMS content to the original YP Auto Rental defaults? This updates the live landing page and preview immediately."
    );
    if (!confirmed) return;
    resetData();
    toast.success("Reset to defaults", {
      description: "All sections were restored to the original YP content.",
    });
  };

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm font-medium text-slate-500">
        Loading YP Visual CMS…
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-200/70 font-sans text-slate-900">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 xl:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B1F4B] to-[#1D5BFF] pb-0.5 text-[11px] font-extrabold text-white italic">
            YP
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-bold whitespace-nowrap">YP Visual CMS</p>
            <p className="text-[10px] font-medium whitespace-nowrap text-slate-400">yp-cms-v1 · Miami, FL</p>
          </div>
          <Link
            href="/admin"
            className="ml-1 hidden rounded-md px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 xl:inline-flex"
          >
            Admin
          </Link>
        </div>

        <div
          className="flex shrink-0 items-center gap-0.5 rounded-lg bg-slate-100 p-1"
          role="group"
          aria-label="Preview viewport"
        >
          {VIEWPORTS.map((item) => {
            const Icon = item.icon;
            const active = viewport === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setViewport(item.id)}
                title={item.label}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[11.5px] font-semibold whitespace-nowrap transition-colors",
                  active
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                <Icon className="size-3.5" />
                <span className="hidden xl:inline">{item.label}</span>
                <span className="xl:hidden">{item.short}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-1"
            role="group"
            aria-label="Editing mode"
          >
            <button
              type="button"
              onClick={() => setEditMode(true)}
              aria-pressed={editMode}
              title="Click sections in the preview to edit them"
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors",
                editMode
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Pencil className="size-3.5" />
              Edit Mode
            </button>
            <button
              type="button"
              onClick={() => setEditMode(false)}
              aria-pressed={!editMode}
              title="Preview links and buttons normally"
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors",
                !editMode
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Eye className="size-3.5" />
              Preview Mode
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            title="Reset all CMS content to defaults"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold whitespace-nowrap text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <RotateCcw className="size-3.5" />
            <span className="hidden xl:inline">Reset to Defaults</span>
            <span className="xl:hidden">Reset</span>
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Save className="size-3.5" />
            Save &amp; Publish
          </button>
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <span className="hidden sm:inline">Open Live Site</span><span className="sm:hidden">Live</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <CmsSidebar
          activeSectionId={activeSectionId}
          onSelectSection={handleSelectSection}
        />

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/75 px-4 py-1.5 text-[11px] text-slate-500">
            <span className="truncate">
              Live preview · {activeViewport.label} · {zoomPct}% zoom ·{" "}
              {editMode
                ? "Click any section in the preview to open its editor"
                : "Preview mode — links and buttons are clickable"}
            </span>
            <span className="shrink-0 font-medium text-slate-500">
              {publishedAt
                ? `Published ${new Date(publishedAt).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}`
                : "Draft · changes auto-sync to /"}
            </span>
          </div>

          <div
            ref={paneRef}
            className="flex min-h-0 flex-1 items-start justify-center overflow-hidden bg-slate-200/70 p-3"
          >
            {pane.width > 0 && (
              <div
                className="relative overflow-hidden rounded-xl border border-slate-300 bg-white shadow-xl"
                style={{ width: frameWidth, height: frameHeight }}
              >
                <div
                  className="h-full w-full"
                  style={{
                    width: deviceWidth,
                    height: innerHeight,
                    transform: `scale(${zoom})`,
                    transformOrigin: "top left",
                  }}
                >
                  <iframe
                    ref={iframeRef}
                    src="/cms-preview"
                    title="YP Auto Rental live preview"
                    className="block h-full w-full border-0 bg-white"
                    onLoad={() => {
                      previewReadyRef.current = true;
                      sendInit();
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <Toaster position="bottom-right" richColors />
    </div>
  );
}
