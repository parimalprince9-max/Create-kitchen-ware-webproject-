import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AppHeader from "@/components/AppHeader";
import PricingCards from "@/components/PricingCards";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let credits: number | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("credits")
      .eq("id", user.id)
      .maybeSingle();
    credits = profile?.credits ?? 0;
  }

  return (
    <div className="min-h-screen">
      {user ? (
        <AppHeader credits={credits} />
      ) : (
        <header className="sticky top-0 z-30 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-extrabold">
              Script<span className="text-brand-500">Kit</span>
            </Link>
            <Link href="/login" className="btn-primary py-2">
              Start for free
            </Link>
          </div>
        </header>
      )}

      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="text-center text-3xl font-bold sm:text-4xl">Buy credits</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-neutral-400">
          Each generation = 1 credit. No monthly subscription — buy as many as you need, they never
          expire.
        </p>
        <div className="mt-10">
          <PricingCards isLoggedIn={!!user} userEmail={user?.email ?? undefined} />
        </div>
      </main>
    </div>
  );
}
