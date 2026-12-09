import { createClient } from "@supabase/supabase-js";

// Server-only client. SUPABASE_SECRET_KEY never reaches the browser:
// this module is only imported from server components / route handlers.
export function createSupabaseServerClient() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
