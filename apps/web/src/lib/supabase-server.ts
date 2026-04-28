import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

let cached: SupabaseClient | null = null;

export function getSupabaseServerClient(): SupabaseClient | null {
  if (cached) {
    return cached;
  }

  if (!env.supabaseUrl) {
    return null;
  }

  const key = env.supabaseServiceRoleKey ?? env.supabaseAnonKey;
  if (!key) {
    return null;
  }

  cached = createClient(env.supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return cached;
}
