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
          <img
            loading="lazy"
            src="/images/yp-logo.png"
            alt={copy.brandName}
            width={243}
            height={126}
            style={{ height: "36px", width: "auto", objectFit: "contain" }}
          />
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
