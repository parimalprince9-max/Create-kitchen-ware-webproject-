import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Generator from "@/components/Generator";

export const dynamic = "force-dynamic";

export default async function AppPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/app");
  }

  // Ensure a profile row exists (the DB trigger normally creates it on signup;
  // this is a safety net for older accounts).
  const { data: profile } = await supabase
    .from("profiles")
    .select("credits")
    .eq("id", user.id)
    .maybeSingle();

  const credits = profile?.credits ?? 0;

  return <Generator initialCredits={credits} />;
}
