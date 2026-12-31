"use client";

import * as React from "react";

export function BlurFade({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  blur?: string;
  offset?: number;
  delay?: number;
}) {
  return <div className={className}>{children}</div>;
}
