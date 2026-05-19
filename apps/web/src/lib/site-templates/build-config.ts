import { generateLogoDataUrl } from "@/lib/site-templates/generate-logo";
import { suggestTemplateId } from "@/lib/site-templates/registry";
import { getTemplateImages } from "@/lib/site-templates/template-images";
import type { Lead } from "@/lib/prototype-data";
import type { SiteConfig, SiteTemplateId } from "@/lib/site-templates/types";

const DEFAULT_SERVICES: Record<string, string[]> = {
  trades: ["Emergency call-outs", "Installations", "Maintenance plans", "Free quotes"],
  dental: ["Check-ups", "Cosmetic dentistry", "Hygiene", "Emergency care"],
  landscape: ["Garden design", "Lawn care", "Hard landscaping", "Seasonal tidy-ups"],
  legal: ["Consultations", "Contracts", "Dispute resolution", "Business advice"],
  default: ["Core service", "Premium package", "Same-week availability", "Local support"],
};

function servicesForCategory(category: string): string[] {
  const c = category.toLowerCase();
  if (c.includes("plumb") || c.includes("electric") || c.includes("hvac")) {
    return DEFAULT_SERVICES.trades;
  }
  if (c.includes("dental") || c.includes("health")) {
    return DEFAULT_SERVICES.dental;
  }
  if (c.includes("land")) {
    return DEFAULT_SERVICES.landscape;
  }
  if (c.includes("law")) {
    return DEFAULT_SERVICES.legal;
  }
  return DEFAULT_SERVICES.default;
}

function defaultTagline(businessName: string, category: string, city: string): string {
  return `${category} specialists serving ${city} — trusted by local customers near ${businessName.split(" ")[0]}.`;
}

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function sanitizeHexColor(color: string | undefined, fallback: string): string {
  const trimmed = color?.trim() ?? "";
  return HEX_COLOR.test(trimmed) ? trimmed : fallback;
}

export function sanitizeLogoUrl(url: string | undefined): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) {
    return undefined;
  }
  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export type SiteBuilderInput = {
  lead: Lead;
  templateId?: SiteTemplateId;
  tagline?: string;
  primaryColor?: string;
  accentColor?: string;
  logoUrl?: string;
  phone?: string;
  services?: string[];
  about?: string;
  ctaLabel?: string;
};

export function buildSiteConfigFromLead(input: SiteBuilderInput): SiteConfig {
  const templateId = input.templateId ?? suggestTemplateId(input.lead.category);
  const services =
    input.services && input.services.length > 0
      ? input.services
      : servicesForCategory(input.lead.category);
  const primaryColor = sanitizeHexColor(input.primaryColor, "#22d3ee");
  const accentColor = sanitizeHexColor(input.accentColor, "#a78bfa");
  const userLogo = sanitizeLogoUrl(input.logoUrl);
  const images = getTemplateImages(templateId, services.length);

  return {
    templateId,
    branding: {
      businessName: input.lead.businessName,
      tagline:
        input.tagline?.trim() ||
        defaultTagline(input.lead.businessName, input.lead.category, input.lead.city),
      primaryColor,
      accentColor,
      logoUrl: userLogo,
      generatedLogoUrl: userLogo
        ? undefined
        : generateLogoDataUrl(input.lead.businessName, primaryColor, accentColor),
    },
    content: {
      category: input.lead.category,
      city: input.lead.city,
      email: input.lead.email ?? undefined,
      phone: input.phone?.trim() || undefined,
      services,
      about:
        input.about?.trim() ||
        `We help ${input.lead.city} customers with reliable ${input.lead.category.toLowerCase()} services, fast response times, and transparent pricing.`,
      ctaLabel: input.ctaLabel?.trim() || "Book a free consultation",
      heroImageUrl: images.heroImageUrl,
      galleryImages: images.galleryImages,
      serviceImages: images.serviceImages,
    },
  };
}

export function parseServicesField(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
}
