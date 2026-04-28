import { AppShell } from "@/components/app-shell";
import { CreateOutreachForm } from "@/components/create-outreach-form";
import { getLeads, getOutreach } from "@/lib/data";

export default async function OutreachPage() {
  const leads = await getLeads();
  const outreach = await getOutreach();

  return (
    <AppShell
      title="Outreach Center"
      description="Review AI-generated email drafts and track send/open status."
    >
      <CreateOutreachForm leads={leads} />
      <section className="grid gap-4">
        {outreach.length === 0 ? (
          <article className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            No outreach drafts yet. Create one above to track contact progress.
          </article>
        ) : null}
        {outreach.map((item) => {
          const lead = leads.find((entry) => entry.id === item.leadId);
          return (
            <article
              key={item.id}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {lead?.businessName ?? "Unknown lead"}
              </p>
              <p className="mt-1 font-semibold">{item.subject}</p>
              <p className="mt-2 text-sm capitalize">
                Email status: <span className="font-medium">{item.status}</span>
              </p>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
