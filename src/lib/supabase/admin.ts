import { createClient } from "@supabase/supabase-js";

// Service-role Supabase client. SERVER ONLY. Bypasses RLS.
// Used exclusively inside API routes for privileged mutations
// (crediting/decrementing credits, inserting payments).
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
