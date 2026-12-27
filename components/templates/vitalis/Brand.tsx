import React from "react";
import Link from "next/link";
import { getTemplateCopy } from "./copy";

export function BrandLogo({
  branded,
  className = "",
}: {
  branded: boolean;
  className?: string;
}) {
  const copy = getTemplateCopy(branded);
  return (
    <Link href="/" aria-label={copy.homeLabel} className={`${className} w-inline-block`.trim()}>
      <span className="brand-lockup">
        {branded ? (
          <>
            <span aria-hidden="true" className="yp-header-mark">{copy.shortBrand}</span>
            <span
              className="brand-name"
              style={{ fontSize: "clamp(14px, 1.6vw, 18px)", whiteSpace: "nowrap" }}
            >
              {copy.brandName}
            </span>
          </>
        ) : (
          <>
            <img loading="lazy" src="/vitalis/assets/vitalis-mark.svg" alt="" width={18} height={30} className="logo-mark" />
            <span className="brand-name">{copy.brandName}</span>
          </>
        )}
      </span>
    </Link>
  );
}
