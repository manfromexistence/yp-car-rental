"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { YpLogoFull } from "@/components/mobile-app/Logo";
import { YP_EASE } from "@/components/mobile-app/motion";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("App error boundary caught:", error);
  }, [error]);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F7FAFF] px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: YP_EASE }}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_20px_60px_rgba(11,34,83,0.08)]"
      >
        <div className="mb-6 flex justify-center">
          <YpLogoFull className="h-11 w-auto" />
        </div>
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="size-7" />
        </div>
        <h1 className="mt-5 text-[22px] font-extrabold tracking-tight text-[#0A1633]">
          Something went wrong
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-slate-500">
          An unexpected error interrupted this screen. You can retry or return to the home view.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E51D9] px-4 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#0B43B8]"
          >
            <RotateCcw className="size-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="flex h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-semibold text-[#0B2253] transition hover:bg-slate-50"
          >
            Go Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
