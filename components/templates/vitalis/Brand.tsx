"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const YP_NAME = "YP Auto Rental";
const TEMPLATE_NAME = "Vitalis";

/** The homepage is YP-branded; /heath and /health remain the untouched template. */
export function useTemplateBrand() {
  const pathname = usePathname() || "/";
  const isYp = pathname === "/";
  return {
    isYp,
    name: isYp ? YP_NAME : TEMPLATE_NAME,
    shortName: isYp ? "YP" : TEMPLATE_NAME,
    cta: isYp ? "Get YP App" : "Get Vitalis App",
    legal: isYp ? "YP Auto Rental LLC" : "Vitalis Health Inc.",
    homeLabel: isYp ? "YP Auto Rental home" : "Vitalis home",
  };
}

export function BrandName({ short = false }: { short?: boolean }) {
  const brand = useTemplateBrand();
  return <>{short ? brand.shortName : brand.name}</>;
}

/** Replaces template brand mentions in copy without changing the section content. */
export function BrandCopy({ children }: { children: string }) {
  const brand = useTemplateBrand();
  const replace = (text: string, name: string) =>
    text.replace(/\bVITALIS\b/g, name.toUpperCase()).replace(/\bVitalis\b/g, name);
  return <>{replace(children, brand.name)}</>;
}

export function BrandText({ yp, template }: { yp: string; template: string }) {
  const brand = useTemplateBrand();
  return <>{brand.isYp ? yp : template}</>;
}

export function BrandCta() {
  const brand = useTemplateBrand();
  return <>{brand.cta}</>;
}

export function BrandLogo({ className = "" }: { className?: string }) {
  const brand = useTemplateBrand();
  return (
    <Link href="/" aria-label={brand.homeLabel} className={`${className} w-inline-block`.trim()}>
      <span className="brand-lockup">
        {brand.isYp ? (
          <>
            <span aria-hidden="true" className="yp-header-mark">YP</span>
            <span className="brand-name" style={{ fontSize: "clamp(14px, 1.6vw, 18px)", whiteSpace: "nowrap" }}>
              {YP_NAME}
            </span>
          </>
        ) : (
          <>
            <img loading="lazy" src="/vitalis/assets/vitalis-mark.svg" alt="" width={18} height={30} className="logo-mark" />
            <span className="brand-name">{TEMPLATE_NAME}</span>
          </>
        )}
      </span>
    </Link>
  );
}
