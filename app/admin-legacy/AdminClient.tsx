"use client";

import Link from "next/link";

export default function AdminClient() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">Legacy Admin Disabled</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        This legacy route required dependencies that were not imported. Use the main YP Auto Rental Admin Desk instead.
      </p>
      <Link
        href="/admin"
        className="inline-flex h-9 items-center rounded-lg bg-[#1D5BFF] px-4 text-xs font-semibold text-white hover:bg-[#1749d6]"
      >
        Open Admin Desk
      </Link>
    </div>
  );
}
