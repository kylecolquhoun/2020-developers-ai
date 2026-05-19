import { AppShell } from "@/components/app-shell";
import { CleanupDemoSitesPanel } from "@/components/cleanup-demo-sites-panel";
import { SiteBuilderForm } from "@/components/site-builder-form";
import { cleanupExpiredDemoSites, getDemoSites, getLeads } from "@/lib/data";
import { env } from "@/lib/env";
import Link from "next/link";

export default async function SitesPage() {
  if (env.autoCleanupDemoSites) {
    await cleanupExpiredDemoSites(env.demoSiteRetentionHours);
  }

  const leads = await getLeads();
  const demoSites = await getDemoSites();

  return (
    <AppShell
      title="Site Manager"
      description="Generate sleek preset sites with imagery, auto-generated logos, and 24h storage cleanup."
    >
      <SiteBuilderForm leads={leads} />
      <CleanupDemoSitesPanel defaultHours={env.demoSiteRetentionHours} />
      <section className="grid gap-4">
        {demoSites.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            No demo sites yet. Use the form above to generate your first site.
          </p>
        ) : (
          demoSites.map((site) => {
            const lead = leads.find((item) => item.id === site.leadId);
            const previewHref = `/preview/${site.id}`;
            return (
              <article
                key={site.id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
              >
                {site.siteConfig?.content.heroImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={site.siteConfig.content.heroImageUrl}
                    alt=""
                    className="h-32 w-full object-cover"
                  />
                ) : null}
                <div className="p-4">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {lead?.businessName ?? "Unknown business"}
                  </p>
                  <p className="mt-1 text-lg font-semibold">{site.template}</p>
                  {lead ? (
                    <p className="mt-1 text-sm text-zinc-500">
                      {lead.category} · {lead.city}
                      {lead.email ? ` · ${lead.email}` : ""}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm">
                    <Link
                      className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      href={previewHref}
                      target="_blank"
                    >
                      Open preview
                    </Link>
                  </p>
                  <p className="mt-2 text-sm capitalize">
                    Status: <span className="font-medium">{site.status}</span>
                  </p>
                </div>
              </article>
            );
          })
        )}
      </section>
    </AppShell>
  );
}
