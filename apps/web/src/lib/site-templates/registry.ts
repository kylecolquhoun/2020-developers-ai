import type { SiteTemplateId } from "@/lib/site-templates/types";

export type TemplateMeta = {
  id: SiteTemplateId;
  label: string;
  description: string;
  industries: string[];
};

export const SITE_TEMPLATES: TemplateMeta[] = [
  {
    id: "trades-pro",
    label: "Trades Pro",
    description: "Bold imagery and glass UI for plumbers, electricians, and HVAC.",
    industries: ["plumb", "electric", "hvac", "trade", "repair"],
  },
  {
    id: "dental-glow",
    label: "Dental Glow",
    description: "Clean clinical aesthetic with soft neon highlights.",
    industries: ["dental", "clinic", "health", "medical"],
  },
  {
    id: "landscape-aura",
    label: "Landscape Aura",
    description: "Organic glass panels for outdoor and garden brands.",
    industries: ["landscape", "garden", "outdoor", "lawn"],
  },
  {
    id: "legal-edge",
    label: "Legal Edge",
    description: "Premium dark mode for solicitors and consultants.",
    industries: ["law", "legal", "solicitor", "attorney"],
  },
  {
    id: "service-neo",
    label: "Service Neo",
    description: "Universal web3-style layout for any local service.",
    industries: [],
  },
];

export function suggestTemplateId(category: string): SiteTemplateId {
  const normalized = category.toLowerCase();
  const match = SITE_TEMPLATES.find(
    (template) =>
      template.id !== "service-neo" &&
      template.industries.some((keyword) => normalized.includes(keyword)),
  );
  return match?.id ?? "service-neo";
}

export function getTemplateMeta(id: SiteTemplateId): TemplateMeta {
  return SITE_TEMPLATES.find((t) => t.id === id) ?? SITE_TEMPLATES[4];
}
