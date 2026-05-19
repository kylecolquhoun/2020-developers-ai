import { demoSiteBelongsToCurrentOrg } from "@/lib/data";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { shouldUseSupabaseData } from "@/lib/supabase-health";
import { requireAppSession } from "@/lib/auth";
import { getRuntimeSiteConfig } from "@/lib/demo-site-store";
import type { SiteConfig } from "@/lib/site-templates/types";

function isMissingSiteConfigColumn(message: string): boolean {
  const normalized = message.toLowerCase();
  return (
    normalized.includes("site_config") ||
    (normalized.includes("column") && normalized.includes("does not exist")) ||
    normalized.includes("schema cache")
  );
}

async function hasSiteConfigColumn(): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return false;
  }

  const { error } = await supabase.from("demo_sites").select("site_config").limit(1);
  return !error;
}

export async function ensureDemoSiteConfigColumn(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!shouldUseSupabaseData()) {
    return { ok: true, message: "Prototype mode — no database migration required." };
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Supabase is not configured." };
  }

  if (await hasSiteConfigColumn()) {
    return { ok: true, message: "Branding column is already enabled." };
  }

  const { error } = await supabase.rpc("apply_demo_site_config_migration", {});

  if (error) {
    const detail = error.message?.trim() || "Unknown RPC error";
    const hint =
      error.code === "PGRST202"
        ? " Run db/migrations/20260519_add_demo_site_config.sql in the Supabase SQL editor (one time)."
        : "";
    return {
      ok: false,
      message: `Could not apply migration automatically (${detail}).${hint}`,
    };
  }

  if (await hasSiteConfigColumn()) {
    return { ok: true, message: "Branding column added successfully." };
  }

  return {
    ok: false,
    message:
      "Migration ran but the API still cannot see site_config. In Supabase SQL editor run: NOTIFY pgrst, 'reload schema'; then retry.",
  };
}

export async function persistDemoSiteBranding(siteId: string): Promise<{
  ok: boolean;
  message: string;
}> {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const belongsToOrg = await demoSiteBelongsToCurrentOrg(siteId);
  if (!belongsToOrg) {
    return { ok: false, message: "Demo site not found in your organization." };
  }

  const siteConfig: SiteConfig | undefined = getRuntimeSiteConfig(siteId);
  if (!siteConfig) {
    return {
      ok: false,
      message:
        "Branding data was not found for this session. Regenerate the site, then click persist branding immediately.",
    };
  }

  const columnResult = await ensureDemoSiteConfigColumn();
  if (!columnResult.ok) {
    return columnResult;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Supabase is not configured." };
  }

  const { error } = await supabase
    .from("demo_sites")
    .update({ site_config: siteConfig })
    .eq("id", siteId);

  if (error) {
    if (isMissingSiteConfigColumn(error.message)) {
      return {
        ok: false,
        message:
          "The site_config column is still missing from the API schema. Run db/migrations/20260519_add_demo_site_config.sql in Supabase, then NOTIFY pgrst, 'reload schema';",
      };
    }
    return { ok: false, message: error.message };
  }

  return {
    ok: true,
    message: "Branding saved to database. Preview and outreach will use persisted settings.",
  };
}
