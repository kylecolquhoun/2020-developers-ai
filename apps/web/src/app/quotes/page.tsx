import { AppShell } from "@/components/app-shell";
import { CreateQuoteForm } from "@/components/create-quote-form";
import { getLeads, getQuotes } from "@/lib/data";

export default async function QuotesPage() {
  const leads = await getLeads();
  const quotes = await getQuotes();

  return (
    <AppShell
      title="Quote Generator"
      description="Create and manage website package quotes for shortlisted leads."
    >
      <CreateQuoteForm leads={leads} />
      <section className="grid gap-4">
        {quotes.map((quote) => {
          const lead = leads.find((entry) => entry.id === quote.leadId);
          return (
            <article
              key={quote.id}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {lead?.businessName ?? "Unknown lead"}
              </p>
              <p className="mt-1 text-lg font-semibold">{quote.packageName}</p>
              <p className="mt-1 text-sm">Amount: £{quote.amountGbp}</p>
              <p className="mt-2 text-sm capitalize">
                Status: <span className="font-medium">{quote.status}</span>
              </p>
            </article>
          );
        })}
      </section>
    </AppShell>
  );
}
