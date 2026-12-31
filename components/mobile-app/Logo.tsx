"use client";

import * as React from "react";
import { KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";

export function YpLogoFull({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const isDark = variant === "dark";
  return (
    <div
      role="img"
      aria-label="Nextkeysauto"
      className={cn(
        "inline-flex select-none flex-col items-center justify-center leading-none",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl shadow-sm",
            isDark
              ? "bg-white/15 text-[#F5A623] ring-1 ring-white/25 backdrop-blur-xs"
              : "bg-[#0E51D9] text-white shadow-[0_6px_16px_rgba(14,81,217,0.28)]"
          )}
        >
          <KeyRound className="size-5 -rotate-45 stroke-[2.3]" />
        </span>
        <div className="flex flex-col items-start">
          <span
            className={cn(
              "text-[22px] font-black italic tracking-tight",
              isDark ? "text-white" : "text-[#0B2253]"
            )}
          >
            Nextkeys<span className={isDark ? "text-[#F5A623]" : "text-[#0E51D9]"}>auto</span>
          </span>
          <span
            className={cn(
              "mt-0.5 h-[2.5px] w-full rounded-full",
              isDark
                ? "bg-gradient-to-r from-[#F5A623] via-[#F5A623]/80 to-transparent"
                : "bg-gradient-to-r from-[#F5A623] via-[#0E51D9] to-transparent"
            )}
          />
        </div>
      </div>
    </div>
  );
}

export function YpLogoMark({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const isDark = variant === "dark";
  return (
    <span
      role="img"
      aria-label="Nextkeysauto"
      className={cn(
        "inline-flex aspect-square shrink-0 select-none items-center justify-center rounded-xl",
        isDark ? "bg-white/15 text-[#F5A623]" : "bg-[#0E51D9] text-white",
        className
      )}
    >
      <KeyRound className="h-[58%] w-[58%] -rotate-45 stroke-[2.3]" />
    </span>
  );
}

export function YpHeaderLockup({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <YpLogoMark className="h-6 w-6 rounded-lg" />
      <span className="whitespace-nowrap text-[13px] font-black italic tracking-tight text-[#0B2253]">
        Nextkeys<span className="text-[#0E51D9]">auto</span>
      </span>
    </div>
  );
}
