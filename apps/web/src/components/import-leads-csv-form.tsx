"use client";

import { useActionState } from "react";
import { importLeadsCsvAction } from "@/app/leads/actions";

const initialState = { ok: true, message: "" };

export function ImportLeadsCsvForm() {
  const [state, formAction, isPending] = useActionState(
    importLeadsCsvAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold">Import leads (CSV)</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-300">
        CSV headers: businessName, category, city, email
      </p>
      <div className="flex items-center gap-3">
        <input
          type="file"
          name="csvFile"
          accept=".csv,text/csv"
          className="text-sm"
          required
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? "Importing..." : "Import CSV"}
        </button>
      </div>
      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
