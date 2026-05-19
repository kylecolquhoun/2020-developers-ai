import type { CSSProperties } from "react";
import type { SiteBranding, SiteConfig } from "@/lib/site-templates/types";

type SiteTemplateRendererProps = {
  config: SiteConfig;
};

function BrandLogo({ branding }: { branding: SiteBranding }) {
  const src = branding.logoUrl || branding.generatedLogoUrl;
  if (!src) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${branding.businessName} logo`}
      className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white/20 shadow-lg shadow-black/40"
    />
  );
}

export function SiteTemplateRenderer({ config }: SiteTemplateRendererProps) {
  const { branding, content, templateId } = config;
  const heroAccent =
    templateId === "dental-glow"
      ? "from-cyan-400/25 via-slate-900/80 to-emerald-500/20"
      : templateId === "landscape-aura"
        ? "from-emerald-500/30 via-slate-950/70 to-lime-400/10"
        : templateId === "legal-edge"
          ? "from-indigo-600/35 via-slate-950/90 to-violet-700/30"
          : "from-cyan-500/35 via-violet-700/25 to-fuchsia-600/15";

  const brandVars = {
    "--brand-primary": branding.primaryColor,
    "--brand-accent": branding.accentColor,
  } as CSSProperties;

  return (
    <div className="min-h-screen bg-[#030408] text-zinc-100" style={brandVars}>
      <div className={`pointer-events-none fixed inset-0 bg-gradient-to-br ${heroAccent}`} aria-hidden />
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08), transparent 35%), radial-gradient(circle at 80% 0%, rgba(255,255,255,0.06), transparent 30%)",
        }}
        aria-hidden
      />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-4">
          <BrandLogo branding={branding} />
          <div>
            <p className="text-xl font-semibold tracking-tight">{branding.businessName}</p>
            <p className="text-xs uppercase tracking-[0.25em] text-zinc-400">{content.category}</p>
          </div>
        </div>
        <a
          href="#contact"
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-black shadow-lg transition hover:scale-[1.02]"
          style={{
            background: `linear-gradient(135deg, var(--brand-primary), var(--brand-accent))`,
          }}
        >
          {content.ctaLabel}
        </a>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-14 px-6 pb-20">
        <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <p className="inline-flex rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-cyan-200/90">
              {content.city} · Premium local service
            </p>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              {branding.tagline}
            </h1>
            <p className="max-w-xl text-lg text-zinc-300">{content.about}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#contact"
                className="rounded-full px-6 py-3 text-sm font-semibold text-black"
                style={{
                  background: `linear-gradient(135deg, var(--brand-primary), var(--brand-accent))`,
                }}
              >
                {content.ctaLabel}
              </a>
              {content.phone ? (
                <a
                  href={`tel:${content.phone}`}
                  className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm backdrop-blur transition hover:bg-white/10"
                >
                  Call {content.phone}
                </a>
              ) : null}
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              {["Same-week slots", "Transparent pricing", "Local experts"].map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-xs text-zinc-300"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.heroImageUrl}
              alt={`${branding.businessName} hero`}
              className="h-[420px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030408] via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/15 bg-black/40 p-4 backdrop-blur-md">
              <p className="text-sm font-medium">Built for {content.city}</p>
              <p className="text-xs text-zinc-300">Modern, mobile-first, conversion-focused layout</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
            Work showcase
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {content.galleryImages.map((imageUrl) => (
              <div
                key={imageUrl}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Project showcase"
                  className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
            Services
          </h2>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {content.services.map((service, index) => (
              <article
                key={service}
                className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] backdrop-blur-md transition hover:border-cyan-300/40"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.serviceImages[index] ?? content.serviceImages[0]}
                  alt={service}
                  className="h-36 w-full object-cover"
                />
                <div className="p-5">
                  <div
                    className="mb-3 h-1 w-12 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, var(--brand-primary), var(--brand-accent))`,
                    }}
                  />
                  <p className="text-lg font-medium text-zinc-50">{service}</p>
                  <p className="mt-1 text-sm text-zinc-400">Serving {content.city} and nearby areas</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="contact"
          className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-8 backdrop-blur-xl"
        >
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <h2 className="text-3xl font-semibold">Ready to get started?</h2>
              <p className="mt-2 max-w-xl text-zinc-300">
                Reach {branding.businessName} today — fast replies, clear quotes, and professional
                service across {content.city}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              {content.email ? (
                <a
                  href={`mailto:${content.email}`}
                  className="rounded-xl border border-white/15 bg-black/30 px-4 py-2 hover:bg-white/10"
                >
                  {content.email}
                </a>
              ) : null}
              {content.phone ? (
                <a
                  href={`tel:${content.phone}`}
                  className="rounded-xl border border-white/15 bg-black/30 px-4 py-2 hover:bg-white/10"
                >
                  {content.phone}
                </a>
              ) : null}
            </div>
          </div>
          <p className="mt-6 text-xs text-zinc-500">
            {templateId.replaceAll("-", " ")} preset · Powered by 2020 Developers AI
            {!branding.logoUrl ? " · Auto-generated logo" : ""}
          </p>
        </section>
      </main>
    </div>
  );
}
