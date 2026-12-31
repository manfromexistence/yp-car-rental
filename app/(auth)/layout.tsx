import Link from "next/link";
import { YpLogoFull } from "@/components/mobile-app/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-zinc-950 px-4 py-12 text-white">
      <Link href="/" aria-label="Nextkeysauto home" className="inline-flex transition-opacity hover:opacity-80">
        <YpLogoFull variant="dark" className="h-14" />
      </Link>
      {children}
    </main>
  );
}
