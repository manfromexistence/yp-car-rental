import { YpLogoMark } from "@/components/mobile-app/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-[#F7FAFF]">
      <YpLogoMark className="h-10 w-auto animate-pulse" />
      <span className="text-[12px] font-semibold tracking-wide text-slate-400">
        Loading YP Auto Rental...
      </span>
    </div>
  );
}
