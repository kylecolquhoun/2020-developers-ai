export const env = {
  clerkPublishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  clerkSecretKey: process.env.CLERK_SECRET_KEY,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  siteAdminEmails: process.env.SITE_ADMIN_EMAILS ?? "",
  budgetCapLeadsPerMonth: process.env.BUDGET_CAP_LEADS_PER_MONTH,
  budgetCapDemoSitesPerMonth: process.env.BUDGET_CAP_DEMO_SITES_PER_MONTH,
  budgetCapOutreachDraftsPerMonth: process.env.BUDGET_CAP_OUTREACH_DRAFTS_PER_MONTH,
  budgetCapQuotesPerMonth: process.env.BUDGET_CAP_QUOTES_PER_MONTH,
};

export const isClerkConfigured = Boolean(
  env.clerkPublishableKey && env.clerkSecretKey,
);

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && (env.supabaseServiceRoleKey || env.supabaseAnonKey),
);

export function parseCommaSeparated(input: string): string[] {
  return input
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}
