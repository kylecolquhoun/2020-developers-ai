import { env, isClerkConfigured, isSupabaseConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export type SetupCheck = {
  label: string;
  ok: boolean;
  hint: string;
};

export async function getSetupChecks(): Promise<SetupCheck[]> {
  const checks: SetupCheck[] = [
    {
      label: "Clerk publishable key",
      ok: Boolean(env.clerkPublishableKey),
      hint: "Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY in apps/web/.env.local",
    },
    {
      label: "Clerk secret key",
      ok: Boolean(env.clerkSecretKey),
      hint: "Set CLERK_SECRET_KEY in apps/web/.env.local",
    },
    {
      label: "Supabase URL",
      ok: Boolean(env.supabaseUrl),
      hint: "Set NEXT_PUBLIC_SUPABASE_URL in apps/web/.env.local",
    },
    {
      label: "Supabase key",
      ok: Boolean(env.supabaseServiceRoleKey || env.supabaseAnonKey),
      hint: "Set SUPABASE_SERVICE_ROLE_KEY (recommended) or NEXT_PUBLIC_SUPABASE_ANON_KEY",
    },
    {
      label: "Supabase service role key",
      ok: Boolean(env.supabaseServiceRoleKey),
      hint: "Set SUPABASE_SERVICE_ROLE_KEY for server-side writes and budget guardrails",
    },
  ];

  if (isSupabaseConfigured) {
    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from("organizations").select("id").limit(1);
      checks.push({
        label: "Database schema applied",
        ok: !error,
        hint: "Run db/schema.sql and db/rls.sql in Supabase SQL editor",
      });

      const { error: usageError } = await supabase
        .from("usage_counters")
        .select("id")
        .limit(1);
      checks.push({
        label: "Usage counters table applied",
        ok: !usageError,
        hint: "Run latest db/schema.sql to add usage_counters",
      });
    }
  }

  checks.push({
    label: "Auth mode",
    ok: isClerkConfigured,
    hint: "Without Clerk keys, app stays in prototype mode",
  });

  return checks;
}
