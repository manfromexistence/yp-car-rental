import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { YpLogoFull } from "@/components/mobile-app/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F7FAFF] px-6 text-center">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-[0_20px_60px_rgba(11,34,83,0.08)]">
        <div className="mb-6 flex justify-center">
          <YpLogoFull className="h-11 w-auto" />
        </div>
        <div className="tabular-nums text-[56px] leading-none font-extrabold tracking-tight text-[#0E51D9]">
          404
        </div>
        <h1 className="mt-3 text-[22px] font-extrabold tracking-tight text-[#0A1633]">
          Page not found
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-slate-500">
          The route you requested isn&apos;t available. Jump back into the mobile app or open the admin desk.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/"
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E51D9] px-4 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#0B43B8]"
          >
            <ArrowLeft className="size-4" />
            Mobile App
          </Link>
          <Link
            href="/admin"
            className="flex h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-semibold text-[#0B2253] transition hover:bg-slate-50"
          >
            Admin Desk
          </Link>
        </div>
      </div>
    </div>
  );
}
