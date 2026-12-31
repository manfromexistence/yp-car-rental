import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-slate-500 sm:flex-row">
        <p>© 2026 YP Auto Rental LLC · Miami, Florida. All rights reserved.</p>
        <div className="flex items-center gap-4 font-semibold">
          <Link href="/about" className="hover:text-[#0B1F4B]">
            About
          </Link>
          <Link href="/admin" className="hover:text-[#0B1F4B]">
            Admin Desk
          </Link>
        </div>
      </div>
    </footer>
  );
}
