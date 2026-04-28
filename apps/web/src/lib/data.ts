import {
  demoSites,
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
  return {
    id: row.id,
    leadId: row.lead_id,
    template: row.template,
    previewUrl: row.preview_url,
    status: row.status,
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

  // Last-resort fallback so solo users can continue even when org context
  // is missing from session.
  return "org_prototype";
}

async function getOrgRowId(): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const clerkOrgId = (await getCurrentClerkOrgId()) ?? "org_prototype";

  const { data: existing, error: existingError } = await supabase
    .from("organizations")
    .select("id")
    .eq("clerk_org_id", clerkOrgId)
    .maybeSingle();

  if (existingError) {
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
    console.error("Failed to create organization row:", error?.message);

    // Last-resort fallback to prototype org row.
    const { data: fallbackRow } = await supabase
      .from("organizations")
      .select("id")
      .eq("clerk_org_id", "org_prototype")
      .maybeSingle();

    if (fallbackRow?.id) {
      return fallbackRow.id as string;
    }

    return null;
  }

  return created.id as string;
}

export async function getLeads(): Promise<Lead[]> {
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
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return demoSites;
  }
  const orgRowId = await getOrgRowId();
  if (!orgRowId) {
    return demoSites;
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
    .select("id,lead_id,template,preview_url,status")
    .in("lead_id", leadIds)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return demoSites;
  }

  return (data as DbDemoSiteRow[]).map(mapDbDemoSite);
}

export async function createDemoSite(input: {
  leadId: string;
  template: string;
  previewUrl: string;
}): Promise<{ ok: boolean; message: string }> {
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

  const { error } = await supabase.from("demo_sites").insert({
    lead_id: input.leadId,
    template: input.template,
    preview_url: input.previewUrl,
    status: "building",
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: "Demo site created." };
}

export async function getOutreach(): Promise<Outreach[]> {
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
