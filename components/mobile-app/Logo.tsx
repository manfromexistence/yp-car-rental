"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function YpLogoFull({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={variant === "dark" ? "/images/yp-logo-white.png" : "/images/yp-logo.png"}
      alt="YP Auto Rental"
      className={cn("h-12 w-auto select-none object-contain", className)}
      draggable={false}
    />
  );
}

export function YpLogoMark({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={variant === "dark" ? "/images/yp-mark-white.png" : "/images/yp-mark.png"}
      alt="YP"
      className={cn("h-8 w-auto select-none object-contain", className)}
      draggable={false}
    />
  );
}

export function YpHeaderLockup({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <YpLogoMark className="h-5 w-auto" />
      <span className="text-[12px] font-extrabold tracking-tight text-[#0B2253] whitespace-nowrap">
        YP AUTO RENTAL
      </span>
    </div>
  );
}
