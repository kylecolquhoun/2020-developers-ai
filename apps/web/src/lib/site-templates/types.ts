export type SiteTemplateId =
  | "trades-pro"
  | "dental-glow"
  | "landscape-aura"
  | "legal-edge"
  | "service-neo";

export type SiteBranding = {
  businessName: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  logoUrl?: string;
  generatedLogoUrl?: string;
};

export type SiteContent = {
  category: string;
  city: string;
  email?: string;
  phone?: string;
  services: string[];
  about: string;
  ctaLabel: string;
  heroImageUrl: string;
  galleryImages: string[];
  serviceImages: string[];
};

export type SiteConfig = {
  templateId: SiteTemplateId;
  branding: SiteBranding;
  content: SiteContent;
};

export type DemoSiteRecord = {
  id: string;
  leadId: string;
  template: string;
  previewUrl: string;
  status: "building" | "ready";
  siteConfig?: SiteConfig;
};
