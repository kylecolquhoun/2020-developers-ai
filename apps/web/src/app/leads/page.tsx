import { AppShell } from "@/components/app-shell";
import { CreateLeadForm } from "@/components/create-lead-form";
import { getLeads } from "@/lib/data";

export default async function LeadsPage() {
  const leads = await getLeads();

  return (
    <AppShell
      title="Lead Feed"
      description="Businesses found without websites. Prototype data shown until live scraping is connected."
    >
      <CreateLeadForm />
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {leads.length === 0 ? (
          <p className="px-4 py-6 text-sm text-zinc-600 dark:text-zinc-300">
            No leads available yet for this organization. Create your first lead above.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <tr>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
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
              </tr>
            ))}
          </tbody>
          </table>
        )}
      </section>
    </AppShell>
  );
}
