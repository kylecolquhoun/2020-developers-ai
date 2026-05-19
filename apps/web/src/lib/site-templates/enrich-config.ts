import {
  sanitizeLogoUrl,
} from "@/lib/site-templates/build-config";
import { generateLogoDataUrl } from "@/lib/site-templates/generate-logo";
import { getTemplateImages } from "@/lib/site-templates/template-images";
import type { SiteConfig } from "@/lib/site-templates/types";

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function safeHexColor(color: string, fallback: string): string {
  return HEX_COLOR.test(color.trim()) ? color.trim() : fallback;
}

export function enrichSiteConfig(config: SiteConfig): SiteConfig {
  const images = getTemplateImages(config.templateId, config.content.services.length);
  const hasImages = Boolean(config.content.heroImageUrl);
  const primaryColor = safeHexColor(config.branding.primaryColor, "#22d3ee");
  const accentColor = safeHexColor(config.branding.accentColor, "#a78bfa");
  const logoUrl = sanitizeLogoUrl(config.branding.logoUrl);

  return {
    ...config,
    branding: {
      ...config.branding,
      primaryColor,
      accentColor,
      logoUrl,
      generatedLogoUrl:
        config.branding.generatedLogoUrl ??
        (logoUrl
          ? undefined
          : generateLogoDataUrl(
              config.branding.businessName,
              primaryColor,
              accentColor,
            )),
    },
    content: {
      ...config.content,
      heroImageUrl: hasImages ? config.content.heroImageUrl : images.heroImageUrl,
      galleryImages:
        (config.content.galleryImages?.length ?? 0) > 0
          ? config.content.galleryImages
          : images.galleryImages,
      serviceImages:
        (config.content.serviceImages?.length ?? 0) > 0
          ? config.content.serviceImages
          : images.serviceImages,
    },
  };
}
