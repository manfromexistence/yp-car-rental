import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-zinc-950 px-4 py-12 text-white">
      <Link href="/" aria-label="YP Auto Rental home" className="inline-flex transition-opacity hover:opacity-80">
        <img
          src="/images/yp-logo-white.png"
          alt="YP Auto Rental"
          width={243}
          height={126}
          className="h-14 w-auto object-contain"
        />
      </Link>
      {children}
    </main>
  );
}
