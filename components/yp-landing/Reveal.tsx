"use client";

import * as React from "react";
import { motion } from "motion/react";
import { useCmsEdit } from "@/components/cms/CmsEditable";
import { cn } from "@/lib/utils";

/**
 * Subtle spring reveal used across the landing page.
 * Disabled inside the CMS preview pane so the editor stays instant and
 * sections never stay hidden when scrolled inside the preview container.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const { preview } = useCmsEdit();

  if (preview) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay }}
    >
      {children}
    </motion.div>
  );
}
