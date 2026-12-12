import { createClient } from "@supabase/supabase-js";

// Server-only client. SUPABASE_SECRET_KEY never reaches the browser:
// this module is only imported from server components and route handlers.
// No NEXT_PUBLIC_ variables are used anywhere in this project.
export function createSupabaseServerClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
