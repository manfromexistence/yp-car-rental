"use client";

import React from "react";
import { useCmsStore } from "@/store/cms-store";
import { YpLandingRenderer } from "./YpLandingRenderer";

export function YpLanding() {
  const data = useCmsStore((s) => s.data);
  return <YpLandingRenderer data={data} editMode={false} />;
}
