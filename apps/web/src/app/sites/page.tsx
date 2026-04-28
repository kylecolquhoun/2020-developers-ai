import { AppShell } from "@/components/app-shell";
import { CreateDemoSiteForm } from "@/components/create-demo-site-form";
import { getDemoSites, getLeads } from "@/lib/data";

export default async function SitesPage() {
  const leads = await getLeads();
  const demoSites = await getDemoSites();

  return (
    <AppShell
      title="Site Manager"
      description="Manage generated demo websites and preview links before sending outreach."
    >
      <CreateDemoSiteForm leads={leads} />
      <section className="grid gap-4">
        {demoSites.length === 0 ? (
          <article className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            No demo sites yet. Create one above to start sharing preview links.
          </article>
        ) : null}
        {demoSites.map((site) => {
          const lead = leads.find((item) => item.id === site.leadId);
          return (
            <article
              key={site.id}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {lead?.businessName ?? "Unknown business"}
              </p>
              <p className="mt-1 text-lg font-semibold">{site.template}</p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                Preview:{" "}
                <a className="text-indigo-600 hover:underline dark:text-indigo-400" href={site.previewUrl}>
                  {site.previewUrl}
                </a>
              </p>
              <p className="mt-2 text-sm capitalize">
                Status: <span className="font-medium">{site.status}</span>
              </p>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
