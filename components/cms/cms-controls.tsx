"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { IMAGE_PRESETS } from "@/store/cms-store";
import { cn } from "@/lib/utils";

const INPUT_CLASS =
  "w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1", className)}>
      {label && (
        <span className="text-[10.5px] font-semibold tracking-wide text-slate-500 uppercase">
          {label}
        </span>
      )}
      {children}
      {hint && <span className="text-[10.5px] leading-snug text-slate-400">{hint}</span>}
    </label>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  className,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <input
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT_CLASS}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  className,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className={cn(INPUT_CLASS, "resize-y leading-relaxed")}
      />
    </Field>
  );
}

export function NumberInput({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
  className,
}: {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        step={step}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        className={INPUT_CLASS}
      />
    </Field>
  );
}

export function SelectInput({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  className?: string;
}) {
  return (
    <Field label={label} className={className}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(INPUT_CLASS, "cursor-pointer")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function ColorInput({
  label,
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#1D5BFF"}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded-md border border-slate-200 bg-white p-0.5"
          aria-label={`${label || "Color"} swatch`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={INPUT_CLASS}
        />
      </div>
    </Field>
  );
}

export function ImagePicker({
  label = "Image",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="space-y-1.5">
        <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value || "/images/splash-hero.jpg"}
            alt=""
            className="h-20 w-full object-cover"
          />
        </div>
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className={cn(INPUT_CLASS, "cursor-pointer")}
          aria-label={`${label} presets`}
        >
          <option value="">Choose a local preset image…</option>
          {IMAGE_PRESETS.map((preset) => (
            <option key={preset.value} value={preset.value}>
              {preset.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/bmw-x5.jpg or https://…"
          className={INPUT_CLASS}
          aria-label={`${label} URL`}
        />
      </div>
    </Field>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-slate-300"
    >
      <span>{label}</span>
      <span
        className={cn(
          "relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full border border-transparent transition-colors",
          checked ? "bg-blue-600" : "bg-slate-300"
        )}
      >
        <span
          className={cn(
            "block size-3.5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-[15px]" : "translate-x-[2px]"
          )}
        />
      </span>
    </button>
  );
}

export function LinesInput({
  label,
  value,
  onChange,
  rows = 4,
  hint = "One item per line",
}: {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        value={(value ?? []).join("\n")}
        rows={rows}
        onChange={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
          )
        }
        className={cn(INPUT_CLASS, "resize-y leading-relaxed")}
      />
    </Field>
  );
}

export function IconBtn({
  label,
  onClick,
  children,
  danger,
  disabled,
  active,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:pointer-events-none disabled:opacity-30",
        danger && "hover:bg-red-50 hover:text-red-600",
        active && "bg-blue-50 text-blue-600"
      )}
    >
      {children}
    </button>
  );
}

export function ItemCard({
  title,
  subtitle,
  visible = true,
  open,
  onToggle,
  onToggleVisible,
  onMoveUp,
  onMoveDown,
  onRemove,
  disableMoveUp,
  disableMoveDown,
  children,
}: {
  title: string;
  subtitle?: string;
  visible?: boolean;
  open: boolean;
  onToggle: () => void;
  onToggleVisible?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove?: () => void;
  disableMoveUp?: boolean;
  disableMoveDown?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-white transition-colors",
        open ? "border-blue-300 shadow-sm" : "border-slate-200",
        visible === false && "bg-slate-50/70"
      )}
    >
      <div className="flex items-center gap-0.5 px-1.5 py-1.5">
        <button
          type="button"
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded px-1 py-0.5 text-left"
          aria-expanded={open}
        >
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 text-slate-400 transition-transform",
              open && "rotate-180 text-blue-600"
            )}
          />
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-slate-800">
              {title || "Untitled"}
            </span>
            {subtitle && (
              <span className="block truncate text-[10.5px] text-slate-400">
                {subtitle}
              </span>
            )}
          </span>
        </button>
        {onToggleVisible && (
          <IconBtn
            label={visible === false ? "Show item" : "Hide item"}
            onClick={onToggleVisible}
            active={visible !== false}
          >
            {visible === false ? (
              <EyeOff className="size-3.5" />
            ) : (
              <Eye className="size-3.5" />
            )}
          </IconBtn>
        )}
        {onMoveUp && (
          <IconBtn label="Move up" onClick={onMoveUp} disabled={disableMoveUp}>
            <ArrowUp className="size-3.5" />
          </IconBtn>
        )}
        {onMoveDown && (
          <IconBtn label="Move down" onClick={onMoveDown} disabled={disableMoveDown}>
            <ArrowDown className="size-3.5" />
          </IconBtn>
        )}
        {onRemove && (
          <IconBtn label="Delete item" onClick={onRemove} danger>
            <Trash2 className="size-3.5" />
          </IconBtn>
        )}
      </div>
      {open && (
        <div className="space-y-2.5 border-t border-slate-100 bg-slate-50/40 px-3 py-3">
          {children}
        </div>
      )}
    </div>
  );
}

export function AddButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-blue-300 bg-blue-50/50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-50"
    >
      <Plus className="size-3.5" />
      {label}
    </button>
  );
}

export function EditorGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10.5px] font-bold tracking-[0.12em] text-slate-400 uppercase">
        {title}
      </p>
      {children}
    </div>
  );
}

export const CMS_INPUT_CLASS = INPUT_CLASS;
