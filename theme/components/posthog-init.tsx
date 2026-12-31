"use client";

import { useEffect } from "react";
import { initPostHog } from "@theme/lib/posthog";

export function PostHogInit() {
  useEffect(() => {
    initPostHog();
  }, []);

  return null;
}
