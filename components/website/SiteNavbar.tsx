import Link from "next/link";

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#0B1F4B] text-xs font-extrabold text-white">
            YP
          </span>
          <span className="text-sm font-extrabold tracking-tight text-[#0B1F4B]">
            YP Auto Rental
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-xs font-semibold text-slate-600">
          <Link href="/about" className="hover:text-[#0B1F4B]">
            About
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-9 items-center rounded-lg bg-[#1D5BFF] px-4 text-white hover:bg-[#1648D6]"
          >
            Admin Desk
          </Link>
        </nav>
      </div>
    </header>
  );
}
