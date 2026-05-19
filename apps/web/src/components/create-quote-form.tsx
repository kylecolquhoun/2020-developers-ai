"use client";

import { useActionState } from "react";
import { createQuoteAction } from "@/app/quotes/actions";
import { Lead } from "@/lib/prototype-data";

const initialState = { ok: true, message: "" };

export function CreateQuoteForm({ leads }: { leads: Lead[] }) {
  const [state, formAction, isPending] = useActionState(
    createQuoteAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold">Create quote</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <select
          name="leadId"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
          defaultValue=""
        >
          <option value="" disabled>
            Select lead
          </option>
          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>
              {lead.businessName}
            </option>
          ))}
        </select>
        <input
          name="packageName"
          list="quote-packages"
          placeholder="Package name"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
        />
        <datalist id="quote-packages">
          <option value="Starter Package" />
          <option value="Growth Package" />
          <option value="Premium Package" />
        </datalist>
        <input
          name="amountGbp"
          type="number"
          min={1}
          placeholder="Amount GBP"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <p
          className={`text-sm ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
        >
          {state.message}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? "Creating..." : "Create quote"}
        </button>
      </div>
    </form>
  );
}
