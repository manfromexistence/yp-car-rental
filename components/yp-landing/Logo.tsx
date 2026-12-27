import React from "react";
import Link from "next/link";

export interface YpBrandLike {
  logoText?: string;
  name?: string;
  tagline?: string;
  accentColor?: string;
}

export function YpBrandLogo({
  light = false,
  className = "",
  brand,
}: {
  light?: boolean;
  className?: string;
  brand?: YpBrandLike;
}) {
  const mark = brand?.logoText?.trim() || "YP";
  const name = brand?.name || "YP Auto Rental";
  const tagline = brand?.tagline || "MIAMI, FLORIDA";
  const accent = brand?.accentColor || "#1D5BFF";

  return (
    <Link
      href="/"
      aria-label={`${name} home`}
      className={`yp-logo ${light ? "yp-logo--light" : ""} ${className}`.trim()}
    >
      <span
        className="yp-logo-mark"
        aria-hidden="true"
        style={{
          background: `linear-gradient(135deg, #0b1f4b 0%, ${accent} 100%)`,
        }}
      >
        {mark}
      </span>
      <span className="yp-logo-text">
        <strong>{name}</strong>
        <small>{tagline}</small>
      </span>
    </Link>
  );
}
