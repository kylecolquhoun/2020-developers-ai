import {
  leads,
  outreach,
  quotes,
  type DemoSite,
  type Lead,
  type Outreach,
  type Quote,
} from "@/lib/prototype-data";
import { auth } from "@clerk/nextjs/server";
import { isClerkConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import {
  isSupabaseNetworkError,
  markSupabaseUnavailable,
  probeSupabaseReachability,
  shouldUseSupabaseData,
} from "@/lib/supabase-health";
import { cache } from "react";
import { randomUUID } from "crypto";
import {
  addRuntimeDemoSite,
  getRuntimeSiteConfig,
  listPrototypeDemoSites,
} from "@/lib/demo-site-store";
import { buildSiteConfigFromLead } from "@/lib/site-templates/build-config";
import { enrichSiteConfig } from "@/lib/site-templates/enrich-config";
import { suggestTemplateId } from "@/lib/site-templates/registry";
import type { SiteConfig, SiteTemplateId } from "@/lib/site-templates/types";

type DbLeadRow = {
  id: string;
  business_name: string;
  category: string;
  city: string;
  website: string | null;
  email: string | null;
  score: number | null;
  status: "new" | "site_ready" | "contacted" | "quoted";
};

type DbOutreachRow = {
  id: string;
  lead_id: string;
  subject: string;
  status: "draft" | "sent" | "opened";
};

type DbQuoteRow = {
  id: string;
  lead_id: string;
  package_name: string;
  amount_gbp: number;
  status: "draft" | "sent" | "accepted";
};

type DbDemoSiteRow = {
  id: string;
  lead_id: string;
  template: string;
  preview_url: string;
  status: "building" | "ready";
  site_config?: SiteConfig | null;
};

function mapDbLead(row: DbLeadRow): Lead {
  return {
    id: row.id,
    businessName: row.business_name,
    category: row.category,
    city: row.city,
    website: row.website,
    email: row.email,
    score: row.score ?? 0,
    status: row.status,
  };
}

function mapDbOutreach(row: DbOutreachRow): Outreach {
  return {
    id: row.id,
    leadId: row.lead_id,
    subject: row.subject,
    status: row.status,
  };
}

function mapDbQuote(row: DbQuoteRow): Quote {
  return {
    id: row.id,
    leadId: row.lead_id,
    packageName: row.package_name,
    amountGbp: row.amount_gbp,
    status: row.status,
  };
}

function mapDbDemoSite(row: DbDemoSiteRow): DemoSite {
  const siteConfig =
    row.site_config && typeof row.site_config === "object"
      ? (row.site_config as SiteConfig)
      : undefined;

  return {
    id: row.id,
    leadId: row.lead_id,
    template: row.template,
    previewUrl: row.preview_url,
    status: row.status,
    siteConfig,
  };
}

async function getCurrentClerkOrgId(): Promise<string | null> {
  if (!isClerkConfigured) {
    return "org_prototype";
  }

  const authState = await auth();
  if (authState.orgId) {
    return authState.orgId;
  }

  // Fallback for users signed in without an active Clerk organization:
  // create/use a personal workspace org key so app flows still work.
  if (authState.userId) {
    return `personal_${authState.userId}`;
  }

  return null;
}

const getOrgRowId = cache(async (): Promise<string | null> => {
  if (!shouldUseSupabaseData()) {
    return null;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const clerkOrgId = await getCurrentClerkOrgId();
  if (!clerkOrgId) {
    return null;
  }

  const { data: existing, error: existingError } = await supabase
    .from("organizations")
    .select("id")
    .eq("clerk_org_id", clerkOrgId)
    .maybeSingle();

  if (existingError) {
    if (isSupabaseNetworkError(existingError.message)) {
      markSupabaseUnavailable(existingError.message);
      return null;
    }
    console.error("Failed to look up organization row:", existingError.message);
  }

  if (existing?.id) {
    return existing.id as string;
  }

  const organizationName = clerkOrgId.startsWith("personal_")
    ? "Personal Workspace"
    : clerkOrgId === "org_prototype"
      ? "Default Workspace"
      : "Clerk Organization";

  const { data: created, error } = await supabase
    .from("organizations")
    .upsert(
      {
        clerk_org_id: clerkOrgId,
        name: organizationName,
      },
      { onConflict: "clerk_org_id" },
    )
    .select("id")
    .single();

  if (error || !created?.id) {
    if (isSupabaseNetworkError(error?.message)) {
      markSupabaseUnavailable(error?.message);
      return null;
    }
    console.error("Failed to create organization row:", error?.message);
    return null;
  }

  return created.id as string;
});

export async function getLeadById(leadId: string): Promise<Lead | null> {
  const all = await getLeads();
  const fromList = all.find((lead) => lead.id === leadId);
  if (fromList) {
    return fromList;
  }

  if (!shouldUseSupabaseData()) {
    return leads.find((lead) => lead.id === leadId) ?? null;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return null;
  }

  const { data, error } = await supabase
    .from("leads")
    .select("id,business_name,category,city,website,email,score,status")
    .eq("id", leadId)
    .eq("organization_id", orgRowId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapDbLead(data as DbLeadRow);
}

export async function demoSiteBelongsToCurrentOrg(siteId: string): Promise<boolean> {
  if (!shouldUseSupabaseData()) {
    return listPrototypeDemoSites().some((site) => site.id === siteId);
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return false;
  }

  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return false;
  }

  const { data: siteRow } = await supabase
    .from("demo_sites")
    .select("lead_id")
    .eq("id", siteId)
    .maybeSingle();

  if (!siteRow?.lead_id) {
    return false;
  }

  const { data: leadRow } = await supabase
    .from("leads")
    .select("id")
    .eq("id", siteRow.lead_id)
    .eq("organization_id", orgRowId)
    .maybeSingle();

  return Boolean(leadRow?.id);
}

function configFromSite(site: DemoSite, lead: Lead | null): SiteConfig {
  if (site.siteConfig) {
    return enrichSiteConfig(site.siteConfig);
  }

  const templateIds: SiteTemplateId[] = [
    "trades-pro",
    "dental-glow",
    "landscape-aura",
    "legal-edge",
    "service-neo",
  ];
  const templateId = templateIds.includes(site.template as SiteTemplateId)
    ? (site.template as SiteTemplateId)
    : suggestTemplateId(lead?.category ?? "service");

  if (lead) {
    return buildSiteConfigFromLead({ lead, templateId });
  }

  return buildSiteConfigFromLead({
    lead: {
      id: site.leadId,
      businessName: "Local Business",
      category: "Service",
      city: "Your area",
      website: null,
      email: null,
      score: 50,
      status: "new",
    },
    templateId,
  });
}

export async function getLeads(): Promise<Lead[]> {
  await probeSupabaseReachability();
  if (!shouldUseSupabaseData()) {
    return leads;
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return leads;
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return leads;
  }

  const { data, error } = await supabase
    .from("leads")
    .select("id,business_name,category,city,website,email,score,status")
    .eq("organization_id", orgRowId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return leads;
  }

  return (data as DbLeadRow[]).map(mapDbLead);
}

export async function createLead(input: {
  businessName: string;
  category: string;
  city: string;
  email?: string;
}): Promise<{ ok: boolean; message: string }> {
  if (!shouldUseSupabaseData()) {
    return { ok: true, message: "Supabase unavailable. Prototype mode only." };
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: true, message: "Supabase not configured. Prototype mode only." };
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return {
      ok: false,
      message:
        "No active organization selected. Sign out/in once, then retry. If it persists, ensure organizations table exists.",
    };
  }

  const payload = {
    organization_id: orgRowId,
    business_name: input.businessName,
    category: input.category,
    city: input.city,
    email: input.email || null,
    website: null,
    score: 50,
    status: "new",
  };

  const { error } = await supabase.from("leads").insert(payload);
  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: "Lead created successfully." };
}

export async function getDemoSites(): Promise<DemoSite[]> {
  if (!shouldUseSupabaseData()) {
    return listPrototypeDemoSites();
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return listPrototypeDemoSites();
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return listPrototypeDemoSites();
  }

  const { data: leadRows } = await supabase
    .from("leads")
    .select("id")
    .eq("organization_id", orgRowId)
    .limit(500);
  const leadIds = (leadRows ?? []).map((row) => row.id as string);
  if (leadIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("demo_sites")
    .select("id,lead_id,template,preview_url,status,site_config")
    .in("lead_id", leadIds)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return listPrototypeDemoSites();
  }

  return (data as DbDemoSiteRow[]).map(mapDbDemoSite);
}

export async function getDemoSiteById(siteId: string): Promise<{
  site: DemoSite;
  config: SiteConfig;
} | null> {
  const normalizedId = siteId.trim();

  const runtimeConfig = getRuntimeSiteConfig(normalizedId);
  const runtimeSite = listPrototypeDemoSites().find((item) => item.id === normalizedId);
  if (runtimeSite) {
    return {
      site: runtimeSite,
      config: runtimeConfig ?? configFromSite(runtimeSite, await getLeadById(runtimeSite.leadId)),
    };
  }

  if (shouldUseSupabaseData()) {
    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { data: row, error } = await supabase
        .from("demo_sites")
        .select("id,lead_id,template,preview_url,status,site_config")
        .eq("id", normalizedId)
        .maybeSingle();

      if (!error && row) {
        const site = mapDbDemoSite(row as DbDemoSiteRow);
        const lead = await getLeadById(site.leadId);
        return { site, config: configFromSite(site, lead) };
      }
    }
  }

  const fallbackSite = listPrototypeDemoSites().find((item) => item.id === normalizedId);
  if (fallbackSite) {
    const lead = await getLeadById(fallbackSite.leadId);
    return { site: fallbackSite, config: configFromSite(fallbackSite, lead) };
  }

  return null;
}

export async function createDemoSite(input: {
  leadId: string;
  siteConfig: SiteConfig;
}): Promise<{
  ok: boolean;
  message: string;
  siteId?: string;
  previewUrl?: string;
  needsBrandingMigration?: boolean;
}> {
  const template = input.siteConfig.templateId;
  const siteId = randomUUID();
  const previewUrl = `/preview/${siteId}`;

  if (!shouldUseSupabaseData()) {
    const site: DemoSite = {
      id: siteId,
      leadId: input.leadId,
      template,
      previewUrl,
      status: "ready",
      siteConfig: input.siteConfig,
    };
    addRuntimeDemoSite(site, input.siteConfig);
    return {
      ok: true,
      message: "Demo site generated (prototype mode).",
      siteId,
      previewUrl,
    };
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const site: DemoSite = {
      id: siteId,
      leadId: input.leadId,
      template,
      previewUrl,
      status: "ready",
      siteConfig: input.siteConfig,
    };
    addRuntimeDemoSite(site, input.siteConfig);
    return {
      ok: true,
      message: "Demo site generated (prototype mode).",
      siteId,
      previewUrl,
    };
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return {
      ok: false,
      message:
        "No active organization selected. Sign out/in once, then retry. If it persists, ensure organizations table exists.",
    };
  }

  const { data: leadRow } = await supabase
    .from("leads")
    .select("id")
    .eq("id", input.leadId)
    .eq("organization_id", orgRowId)
    .maybeSingle();
  if (!leadRow) {
    return { ok: false, message: "Lead not found in active organization." };
  }

  const { data: inserted, error } = await supabase
    .from("demo_sites")
    .insert({
      id: siteId,
      lead_id: input.leadId,
      template,
      preview_url: previewUrl,
      site_config: input.siteConfig,
      status: "ready",
    })
    .select("id,preview_url")
    .single();

  if (error) {
    const missingColumn = error.message.includes("site_config");
    if (missingColumn) {
      const { data: fallbackInsert, error: fallbackError } = await supabase
        .from("demo_sites")
        .insert({
          id: siteId,
          lead_id: input.leadId,
          template,
          preview_url: previewUrl,
          status: "ready",
        })
        .select("id,preview_url")
        .single();
      if (fallbackError) {
        return { ok: false, message: fallbackError.message };
      }
      const fallbackSite: DemoSite = {
        id: fallbackInsert?.id ?? siteId,
        leadId: input.leadId,
        template,
        previewUrl: fallbackInsert?.preview_url ?? previewUrl,
        status: "ready",
        siteConfig: input.siteConfig,
      };
      addRuntimeDemoSite(fallbackSite, input.siteConfig);
      return {
        ok: true,
        message:
          "Demo site created. Click below to add the branding column and save your design to the database.",
        siteId: fallbackSite.id,
        previewUrl: fallbackSite.previewUrl,
        needsBrandingMigration: true,
      };
    }
    return { ok: false, message: error.message };
  }

  return {
    ok: true,
    message: "Demo site generated.",
    siteId: inserted?.id ?? siteId,
    previewUrl: inserted?.preview_url ?? previewUrl,
  };
}

export async function getOutreach(): Promise<Outreach[]> {
  if (!shouldUseSupabaseData()) {
    return outreach;
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return outreach;
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return outreach;
  }

  const { data: leadRows } = await supabase
    .from("leads")
    .select("id")
    .eq("organization_id", orgRowId)
    .limit(500);
  const leadIds = (leadRows ?? []).map((row) => row.id as string);
  if (leadIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("outreach")
    .select("id,lead_id,subject,status")
    .in("lead_id", leadIds)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return outreach;
  }

  return (data as DbOutreachRow[]).map(mapDbOutreach);
}

export async function createOutreach(input: {
  leadId: string;
  subject: string;
}): Promise<{ ok: boolean; message: string }> {
  if (!shouldUseSupabaseData()) {
    return { ok: true, message: "Supabase unavailable. Prototype mode only." };
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: true, message: "Supabase not configured. Prototype mode only." };
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return {
      ok: false,
      message:
        "No active organization selected. Sign out/in once, then retry. If it persists, ensure organizations table exists.",
    };
  }

  const { data: leadRow } = await supabase
    .from("leads")
    .select("id")
    .eq("id", input.leadId)
    .eq("organization_id", orgRowId)
    .maybeSingle();
  if (!leadRow) {
    return { ok: false, message: "Lead not found in active organization." };
  }

  const { error } = await supabase.from("outreach").insert({
    lead_id: input.leadId,
    subject: input.subject,
    status: "draft",
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: "Outreach draft created." };
}

export async function getQuotes(): Promise<Quote[]> {
  if (!shouldUseSupabaseData()) {
    return quotes;
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return quotes;
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return quotes;
  }

  const { data: leadRows } = await supabase
    .from("leads")
    .select("id")
    .eq("organization_id", orgRowId)
    .limit(500);
  const leadIds = (leadRows ?? []).map((row) => row.id as string);
  if (leadIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("quotes")
    .select("id,lead_id,package_name,amount_gbp,status")
    .in("lead_id", leadIds)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return quotes;
  }

  return (data as DbQuoteRow[]).map(mapDbQuote);
}

export async function createQuote(input: {
  leadId: string;
  packageName: string;
  amountGbp: number;
}): Promise<{ ok: boolean; message: string }> {
  if (!shouldUseSupabaseData()) {
    return { ok: true, message: "Supabase unavailable. Prototype mode only." };
  }
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: true, message: "Supabase not configured. Prototype mode only." };
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return {
      ok: false,
      message:
        "No active organization selected. Sign out/in once, then retry. If it persists, ensure organizations table exists.",
    };
  }

  const { data: leadRow } = await supabase
    .from("leads")
    .select("id")
    .eq("id", input.leadId)
    .eq("organization_id", orgRowId)
    .maybeSingle();
  if (!leadRow) {
    return { ok: false, message: "Lead not found in active organization." };
  }

  const { error } = await supabase.from("quotes").insert({
    lead_id: input.leadId,
    package_name: input.packageName,
    amount_gbp: input.amountGbp,
    status: "draft",
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: "Quote created." };
}

export async function getDashboardStats() {
  const currentLeads = await getLeads();
  const currentSites = await getDemoSites();
  const currentOutreach = await getOutreach();
  const currentQuotes = await getQuotes();

  return {
    noWebsiteLeads: currentLeads.filter((lead) => !lead.website).length,
    readySites: currentSites.filter((site) => site.status === "ready").length,
    sentOutreach: currentOutreach.filter((item) => item.status !== "draft").length,
    activeQuotes: currentQuotes.filter((quote) => quote.status !== "accepted").length,
  };
}

export async function cleanupExpiredDemoSites(
  maxAgeHours = 24,
): Promise<{ ok: boolean; message: string; deleted: number }> {
  if (!shouldUseSupabaseData()) {
    return {
      ok: true,
      message: "Prototype mode — no database demo sites to clean up.",
      deleted: 0,
    };
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: false, message: "Supabase is not configured.", deleted: 0 };
  }

  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return {
      ok: false,
      message: "No active organization. Sign in and select an organization.",
      deleted: 0,
    };
  }

  const { data: leadRows } = await supabase
    .from("leads")
    .select("id")
    .eq("organization_id", orgRowId)
    .limit(500);
  const leadIds = (leadRows ?? []).map((row) => row.id as string);
  if (leadIds.length === 0) {
    return {
      ok: true,
      message: `No demo sites older than ${maxAgeHours} hours.`,
      deleted: 0,
    };
  }

  const cutoff = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000).toISOString();

  const { data: expiredRows, error: lookupError } = await supabase
    .from("demo_sites")
    .select("id")
    .in("lead_id", leadIds)
    .lt("created_at", cutoff);

  if (lookupError) {
    return { ok: false, message: lookupError.message, deleted: 0 };
  }

  const expiredIds = (expiredRows ?? []).map((row) => row.id as string);
  const expiredCount = expiredIds.length;
  if (expiredCount === 0) {
    return {
      ok: true,
      message: `No demo sites older than ${maxAgeHours} hours.`,
      deleted: 0,
    };
  }

  const { error: deleteError } = await supabase
    .from("demo_sites")
    .delete()
    .in("id", expiredIds);

  if (deleteError) {
    return { ok: false, message: deleteError.message, deleted: 0 };
  }

  return {
    ok: true,
    message: `Removed ${expiredCount} demo site(s) older than ${maxAgeHours} hours.`,
    deleted: expiredCount,
  };
}
