"use client";

import * as React from "react";
import { motion } from "framer-motion";

export function BlurFade({
  children,
  className,
  offset = 8,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  blur?: string;
  offset?: number;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.32,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
