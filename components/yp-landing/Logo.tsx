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
  const name = brand?.name || "YP Auto Rental";

  return (
    <Link
      href="/"
      aria-label={`${name} home`}
      className={`yp-logo ${light ? "yp-logo--light" : ""} ${className}`.trim()}
    >
      <img
        src={light ? "/images/yp-logo-white.png" : "/images/yp-logo.png"}
        alt={name}
        width={243}
        height={126}
        style={{ height: "36px", width: "auto", objectFit: "contain" }}
      />
    </Link>
  );
}
