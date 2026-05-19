import { AppShell } from "@/components/app-shell";
import { CreateLeadForm } from "@/components/create-lead-form";
import { ImportLeadsCsvForm } from "@/components/import-leads-csv-form";
import { generateDemoForLeadAction } from "@/app/leads/actions";
import { getLeads } from "@/lib/data";

export default async function LeadsPage() {
  const leads = await getLeads();

  return (
    <AppShell
      title="Lead Feed"
      description="Businesses found without websites. Prototype data shown until live scraping is connected."
    >
      <CreateLeadForm />
      <ImportLeadsCsvForm />
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <tr>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="px-4 py-3 font-medium">{lead.businessName}</td>
                <td className="px-4 py-3">{lead.category}</td>
                <td className="px-4 py-3">{lead.city}</td>
                <td className="px-4 py-3">{lead.email ?? "Not found yet"}</td>
                <td className="px-4 py-3">{lead.score}</td>
                <td className="px-4 py-3 capitalize">{lead.status.replace("_", " ")}</td>
                <td className="px-4 py-3">
                  <form action={generateDemoForLeadAction}>
                    <input type="hidden" name="leadId" value={lead.id} />
                    <input type="hidden" name="businessName" value={lead.businessName} />
                    <input type="hidden" name="category" value={lead.category} />
                    <button
                      type="submit"
                      className="rounded-md border border-zinc-300 px-2 py-1 text-xs font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      Quick generate
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </AppShell>
  );
}
