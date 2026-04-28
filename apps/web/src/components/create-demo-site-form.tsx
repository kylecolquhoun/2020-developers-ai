"use client";

import { useActionState } from "react";
import { createDemoSiteAction } from "@/app/sites/actions";
import { Lead } from "@/lib/prototype-data";

const initialState = { ok: true, message: "" };

export function CreateDemoSiteForm({ leads }: { leads: Lead[] }) {
  const [state, formAction, isPending] = useActionState(
    createDemoSiteAction,
    initialState,
  );

  const noLeads = leads.length === 0;

  return (
    <form
      action={formAction}
      className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold">Create demo site</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <select
          name="leadId"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
          defaultValue=""
          disabled={noLeads}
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
          name="template"
          placeholder="Template key"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
          disabled={noLeads}
        />
        <input
          name="previewUrl"
          type="url"
          placeholder="https://demo.2020developers.ai"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
          disabled={noLeads}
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
          disabled={isPending || noLeads}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? "Creating..." : "Create demo"}
        </button>
      </div>
      {noLeads ? (
        <p className="text-sm text-amber-700 dark:text-amber-300">
          Add a lead first before creating a demo site.
        </p>
      ) : null}
    </form>
  );
}
