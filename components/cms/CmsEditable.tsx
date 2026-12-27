"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CmsEditContextValue {
  editMode: boolean;
  preview: boolean;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}

const CmsEditContext = React.createContext<CmsEditContextValue>({
  editMode: false,
  preview: false,
  activeSectionId: "",
  onSelectSection: () => {},
});

export function CmsEditProvider({
  editMode,
  preview = false,
  activeSectionId = "",
  onSelectSection,
  children,
}: {
  editMode: boolean;
  preview?: boolean;
  activeSectionId?: string;
  onSelectSection?: (sectionId: string) => void;
  children: React.ReactNode;
}) {
  const value = React.useMemo(
    () => ({
      editMode,
      preview,
      activeSectionId,
      onSelectSection: onSelectSection ?? (() => {}),
    }),
    [editMode, preview, activeSectionId, onSelectSection]
  );
  return <CmsEditContext.Provider value={value}>{children}</CmsEditContext.Provider>;
}

export function useCmsEdit() {
  return React.useContext(CmsEditContext);
}

export function CmsEditable({
  sectionId,
  label,
  children,
  className,
  style,
}: {
  sectionId: string;
  label: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { editMode, activeSectionId, onSelectSection } = useCmsEdit();
  const isActive = editMode && activeSectionId === sectionId;

  const selectSection = () => {
    if (editMode) onSelectSection(sectionId);
  };

  const closestEditable = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element
      ? (target.closest("[data-cms-section]") as HTMLElement | null)
      : null;

  return (
    <div
      data-cms-section={sectionId}
      data-cms-editable={editMode ? "true" : undefined}
      data-cms-active={isActive ? "true" : undefined}
      style={style}
      onClickCapture={(event) => {
        if (!editMode) return;
        event.preventDefault();
        const closest = closestEditable(event.target);
        if (closest && closest !== event.currentTarget) return;
        event.stopPropagation();
        selectSection();
      }}
      onSubmitCapture={(event) => {
        if (!editMode) return;
        event.preventDefault();
        const closest = closestEditable(event.target);
        if (closest && closest !== event.currentTarget) return;
        event.stopPropagation();
        selectSection();
      }}
      onKeyDownCapture={(event) => {
        if (!editMode) return;
        if (event.key === "Enter" || event.key === " ") {
          const target = event.target as HTMLElement;
          if (
            target.tagName === "A" ||
            target.tagName === "BUTTON" ||
            target.getAttribute("role") === "button"
          ) {
            event.preventDefault();
            const closest = closestEditable(event.target);
            if (closest && closest !== event.currentTarget) return;
            event.stopPropagation();
            selectSection();
          }
        }
      }}
      className={cn(
        "yp-cms-editable relative",
        editMode && "cms-editing",
        isActive && "cms-active",
        className
      )}
    >
      {editMode && (
        <span
          className="cms-section-badge pointer-events-none absolute top-3 left-3 z-[70] inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow-lg ring-2 ring-white/80"
          aria-hidden="true"
        >
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

export const CMS_ADDONS_STUB = undefined;
