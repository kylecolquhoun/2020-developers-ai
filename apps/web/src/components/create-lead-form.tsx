"use client";

import { useActionState } from "react";
import { createLeadAction } from "@/app/leads/actions";

const initialState = { ok: true, message: "" };

export function CreateLeadForm() {
  const [state, formAction, isPending] = useActionState(createLeadAction, initialState);

  return (
    <form action={formAction} className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold">Create lead</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="businessName"
          placeholder="Business name"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
        />
        <input
          name="category"
          placeholder="Category"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
        />
        <input
          name="city"
          placeholder="City"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email (optional)"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
      </div>
      <div className="flex items-center justify-between">
        <p className={`text-sm ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
          {state.message}
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? "Creating..." : "Create lead"}
        </button>
      </div>
    </form>
  );
}
