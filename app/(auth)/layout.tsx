import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-zinc-950 px-4 py-12 text-white">
      <Link href="/" className="text-xl font-bold tracking-tight">
        YP Auto Rental
      </Link>
      {children}
    </main>
  );
}
