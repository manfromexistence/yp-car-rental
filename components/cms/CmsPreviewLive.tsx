"use client";

import * as React from "react";
import type { CmsData } from "@/store/cms-store";
import { DEFAULT_CMS_DATA } from "@/store/cms-store";
import { YpLandingRenderer } from "@/components/yp-landing/YpLandingRenderer";

function scrollToSection(sectionId: string) {
  if (sectionId === "global") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.querySelector(`[data-cms-section="${sectionId}"]`);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/**
 * Rendered inside the `/cms` preview iframe so the exact same
 * `<YpLandingRenderer data={cmsData} editMode={editMode} />` is used with real
 * responsive media queries driven by the iframe viewport width.
 *
 * The iframe keeps local React state only and never writes to the persisted
 * CMS store — the parent `/cms` page is the single writer.
 */
export function CmsPreviewLive() {
  const [data, setData] = React.useState<CmsData>(DEFAULT_CMS_DATA);
  const [editMode, setEditMode] = React.useState(true);
  const [activeSectionId, setActiveSectionId] = React.useState("");
  const [mounted, setMounted] = React.useState(false);

  const post = React.useCallback((message: Record<string, unknown>) => {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(message, window.location.origin);
      }
    } catch {
      /* ignore cross-window errors */
    }
  }, []);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const message = event.data as Record<string, unknown> | null;
      if (!message || typeof message !== "object") return;

      switch (message.type) {
        case "yp-cms-init":
          if (message.data) {
            setData(message.data as CmsData);
          }
          if (typeof message.editMode === "boolean") {
            setEditMode(message.editMode);
          }
          if (typeof message.activeSectionId === "string") {
            setActiveSectionId(message.activeSectionId);
          }
          break;
        case "yp-cms-data":
          if (message.data) {
            setData(message.data as CmsData);
          }
          break;
        case "yp-cms-mode":
          setEditMode(Boolean(message.editMode));
          break;
        case "yp-cms-active":
          if (typeof message.sectionId === "string") {
            setActiveSectionId(message.sectionId);
          }
          break;
        case "yp-cms-scroll":
          if (typeof message.sectionId === "string") {
            scrollToSection(message.sectionId);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener("message", onMessage);
    window.scrollTo(0, 0);
    post({ type: "yp-cms-preview-ready" });

    return () => {
      window.removeEventListener("message", onMessage);
    };
  }, [post]);

  const handleSelectSection = React.useCallback(
    (sectionId: string) => {
      setActiveSectionId(sectionId);
      post({ type: "yp-cms-select", sectionId });
    },
    [post]
  );

  if (!mounted) {
    return <div className="min-h-screen bg-white" />;
  }

  return (
    <div className="min-h-screen bg-white">
      <YpLandingRenderer
        data={data}
        editMode={editMode}
        preview
        activeSectionId={activeSectionId}
        onSelectSection={handleSelectSection}
      />
    </div>
  );
}
