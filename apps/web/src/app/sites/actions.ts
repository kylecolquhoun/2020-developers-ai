"use server";

import { revalidatePath } from "next/cache";
import { requireAppSession } from "@/lib/auth";
import { cleanupExpiredDemoSites, createDemoSite, getLeadById } from "@/lib/data";
import {
  buildSiteConfigFromLead,
  parseServicesField,
} from "@/lib/site-templates/build-config";
import { persistDemoSiteBranding } from "@/lib/db-migrations";
import type { SiteTemplateId } from "@/lib/site-templates/types";

export type CreateDemoSiteFormState = {
  ok: boolean;
  message: string;
  previewUrl?: string;
  siteId?: string;
  needsBrandingMigration?: boolean;
};

export async function createDemoSiteAction(
  _prevState: CreateDemoSiteFormState,
  formData: FormData,
): Promise<CreateDemoSiteFormState> {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const leadId = String(formData.get("leadId") ?? "").trim();
  const templateId = String(formData.get("templateId") ?? "").trim() as SiteTemplateId;
  const tagline = String(formData.get("tagline") ?? "").trim();
  const primaryColor = String(formData.get("primaryColor") ?? "").trim();
  const accentColor = String(formData.get("accentColor") ?? "").trim();
  const logoUrl = String(formData.get("logoUrl") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const servicesRaw = String(formData.get("services") ?? "").trim();
  const about = String(formData.get("about") ?? "").trim();
  const ctaLabel = String(formData.get("ctaLabel") ?? "").trim();

  if (!leadId || !templateId) {
    return { ok: false, message: "Lead and template are required." };
  }

  const lead = await getLeadById(leadId);
  if (!lead) {
    return { ok: false, message: "Selected lead was not found." };
  }

  const siteConfig = buildSiteConfigFromLead({
    lead,
    templateId,
    tagline: tagline || undefined,
    primaryColor: primaryColor || undefined,
    accentColor: accentColor || undefined,
    logoUrl: logoUrl || undefined,
    phone: phone || undefined,
    services: parseServicesField(servicesRaw),
    about: about || undefined,
    ctaLabel: ctaLabel || undefined,
  });

  const result = await createDemoSite({ leadId, siteConfig });

  revalidatePath("/sites");
  revalidatePath("/dashboard");
  revalidatePath("/leads");

  return {
    ok: result.ok,
    message: result.message,
    previewUrl: result.previewUrl,
    siteId: result.siteId,
    needsBrandingMigration: result.needsBrandingMigration,
  };
}

export async function persistDemoSiteBrandingAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
): Promise<{ ok: boolean; message: string }> {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const siteId = String(formData.get("siteId") ?? "").trim();
  if (!siteId) {
    return { ok: false, message: "Missing site id for branding persistence." };
  }

  const result = await persistDemoSiteBranding(siteId);

  revalidatePath("/sites");
  revalidatePath("/dashboard");

  return result;
}

export async function cleanupDemoSitesAction(
  _prevState: { ok: boolean; message: string; deleted: number },
  formData: FormData,
): Promise<{ ok: boolean; message: string; deleted: number }> {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message, deleted: 0 };
  }

  const hours = Number(String(formData.get("hours") ?? "24"));
  const maxAgeHours = Number.isFinite(hours) && hours > 0 ? hours : 24;

  const result = await cleanupExpiredDemoSites(maxAgeHours);

  revalidatePath("/sites");
  revalidatePath("/dashboard");

  return result;
}
