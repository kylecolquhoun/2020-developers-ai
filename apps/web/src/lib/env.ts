export const env = {
  clerkPublishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  clerkSecretKey: process.env.CLERK_SECRET_KEY,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  siteAdminEmails: process.env.SITE_ADMIN_EMAILS,
  allowBootstrapAdminOverride:
    process.env.ALLOW_BOOTSTRAP_ADMIN_OVERRIDE === "true",
  autoCleanupDemoSites: process.env.AUTO_CLEANUP_DEMO_SITES !== "false",
  demoSiteRetentionHours: Number(process.env.DEMO_SITE_RETENTION_HOURS ?? "24"),
};

export function parseCommaSeparated(value: string | undefined): string[] {
  if (!value) {
    return [];
  }
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export const isClerkConfigured = Boolean(
  env.clerkPublishableKey && env.clerkSecretKey,
);

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && (env.supabaseServiceRoleKey || env.supabaseAnonKey),
);
