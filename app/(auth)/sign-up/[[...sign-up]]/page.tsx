import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { clerkConfigured } from "@/lib/rental-access";

export default function Page() {
  if (!clerkConfigured()) {
    return (
      <section className="w-full max-w-sm rounded-3xl border border-white/15 bg-zinc-900 p-8">
        <h1 className="mb-3 text-2xl font-semibold">Sign-up unavailable</h1>
        <p className="text-sm text-zinc-300">
          Clerk is not configured. Private workspaces require Clerk credentials; use the isolated
          test identities only in the dedicated test server.
        </p>
        <Link href="/fleet/" className="mt-4 inline-block text-sm font-semibold text-blue-400">
          Browse vehicles
        </Link>
      </section>
    );
  }
  return (
    <SignUp
      routing="path"
      path="/sign-up"
      appearance={{ variables: { colorPrimary: "#1d5bff", borderRadius: "1rem" } }}
    />
  );
}
