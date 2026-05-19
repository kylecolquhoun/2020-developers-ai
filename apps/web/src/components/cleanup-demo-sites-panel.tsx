"use client";

import { useState, useTransition } from "react";
import { cleanupDemoSitesAction } from "@/app/sites/actions";

type CleanupDemoSitesPanelProps = {
  defaultHours?: number;
};

export function CleanupDemoSitesPanel({ defaultHours = 24 }: CleanupDemoSitesPanelProps) {
  const [hours, setHours] = useState(String(defaultHours));
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
    deleted: number;
  } | null>(null);

  function handleCleanup() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("hours", hours);
      const response = await cleanupDemoSitesAction(
        { ok: true, message: "", deleted: 0 },
        formData,
      );
      setResult(response);
    });
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold">Demo site storage</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Remove demo sites older than your retention window to keep database usage low.
        Auto-cleanup runs when you open this page (configurable via env).
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Delete older than (hours)</span>
          <input
            type="number"
            min={1}
            max={168}
            value={hours}
            onChange={(event) => setHours(event.target.value)}
            className="w-28 rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <button
          type="button"
          onClick={handleCleanup}
          disabled={isPending}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {isPending ? "Cleaning..." : "Clear old demo sites"}
        </button>
      </div>
      {result?.message ? (
        <p
          className={`mt-3 text-sm ${result.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
        >
          {result.message}
        </p>
      ) : null}
    </div>
  );
}
