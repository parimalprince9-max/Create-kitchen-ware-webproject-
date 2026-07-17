"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AppHeader({ credits }: { credits: number | null }) {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/app" className="text-lg font-extrabold">
          Script<span className="text-brand-500">Kit</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm sm:gap-4">
          <Link href="/app" className="text-neutral-300 hover:text-white">
            Generate
          </Link>
          <Link href="/history" className="text-neutral-300 hover:text-white">
            History
          </Link>
          <Link href="/pricing" className="text-neutral-300 hover:text-white">
            Pricing
          </Link>
          {credits !== null && (
            <span
              className="rounded-full border border-brand-600 bg-brand-600/10 px-3 py-1 text-xs font-semibold text-brand-100"
              title="Available credits"
            >
              🪙 {credits} credits
            </span>
          )}
          <button onClick={signOut} className="text-neutral-400 hover:text-white">
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
