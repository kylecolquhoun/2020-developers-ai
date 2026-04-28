import { AppShell } from "@/components/app-shell";
import { getDashboardStats } from "@/lib/data";
import { getSetupChecks } from "@/lib/setup-status";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const { noWebsiteLeads, readySites, sentOutreach, activeQuotes } =
    await getDashboardStats();
  const setupChecks = await getSetupChecks();
  const setupComplete = setupChecks.every((check) => check.ok);

  return (
    <AppShell
      title="Dashboard"
      description="Track lead discovery, demo generation, outreach, and quote activity in one place."
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="No-Website Leads" value={noWebsiteLeads} />
        <StatCard label="Ready Demo Sites" value={readySites} />
        <StatCard label="Outreach Sent" value={sentOutreach} />
        <StatCard label="Open Quotes" value={activeQuotes} />
      </section>
      <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Live setup checklist</h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              setupComplete
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                : "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-300"
            }`}
          >
            {setupComplete ? "Ready for live mode" : "Setup incomplete"}
          </span>
        </div>
        <div className="mt-4 space-y-2 text-sm">
          {setupChecks.map((check) => (
            <div
              key={check.label}
              className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
            >
              <p className="font-medium">
                {check.ok ? "PASS" : "TODO"} - {check.label}
              </p>
              {!check.ok ? (
                <p className="mt-1 text-zinc-600 dark:text-zinc-400">{check.hint}</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
