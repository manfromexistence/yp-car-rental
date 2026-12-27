import Link from "next/link";
import { clerkConfigured } from "@/lib/rental-access";

export default function AccessDenied() {
  return (
    <section className="w-full max-w-md rounded-3xl border border-white/15 bg-zinc-900 p-8 text-center">
      <p className="text-xs font-bold tracking-[0.18em] text-blue-400 uppercase">403 · Access denied</p>
      <h1 className="mt-3 text-2xl font-semibold">Your account lacks access to this workspace.</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Ask an administrator to assign the matching role in Clerk, or return to your own workspace.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
        <Link href="/" className="rounded-full bg-white px-4 py-2 font-semibold text-zinc-950">
          Public site
        </Link>
        <Link href="/fleet/" className="rounded-full border border-white/20 px-4 py-2 font-semibold text-white">
          Browse fleet
        </Link>
        {clerkConfigured() && (
          <Link href="/sign-in/" className="rounded-full border border-white/20 px-4 py-2 font-semibold text-white">
            Switch account
          </Link>
        )}
      </div>
    </section>
  );
}
