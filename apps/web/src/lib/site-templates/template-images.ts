import type { SiteTemplateId } from "@/lib/site-templates/types";

const HERO_BY_TEMPLATE: Record<SiteTemplateId, string> = {
  "trades-pro":
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1600&q=80",
  "dental-glow":
    "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1600&q=80",
  "landscape-aura":
    "https://images.unsplash.com/photo-1558904541-efa843a96f84?auto=format&fit=crop&w=1600&q=80",
  "legal-edge":
    "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1600&q=80",
  "service-neo":
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80",
};

const GALLERY_BY_TEMPLATE: Record<SiteTemplateId, string[]> = {
  "trades-pro": [
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1621905252472-943afaa940e0?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80",
  ],
  "dental-glow": [
    "https://images.unsplash.com/photo-1606811841107-512794e42e37?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=800&q=80",
  ],
  "landscape-aura": [
    "https://images.unsplash.com/photo-1416879595882-3373a0480b5a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1598902108852-98d0b8c4a0e5?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1591857177580-f9881bbefecf?auto=format&fit=crop&w=800&q=80",
  ],
  "legal-edge": [
    "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
  ],
  "service-neo": [
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
  ],
};

const SERVICE_IMAGES_DEFAULT = [
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=600&q=80",
];

export function getTemplateImages(templateId: SiteTemplateId, serviceCount: number) {
  const gallery = GALLERY_BY_TEMPLATE[templateId];
  const serviceImages = Array.from({ length: serviceCount }, (_, index) => {
    return SERVICE_IMAGES_DEFAULT[index % SERVICE_IMAGES_DEFAULT.length];
  });

  return {
    heroImageUrl: HERO_BY_TEMPLATE[templateId],
    galleryImages: gallery,
    serviceImages,
  };
}
