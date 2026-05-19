"use client";

import { useState, useTransition } from "react";
import { persistDemoSiteBrandingAction } from "@/app/sites/actions";

type PersistBrandingButtonProps = {
  siteId: string;
};

export function PersistBrandingButton({ siteId }: PersistBrandingButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null,
  );

  function handlePersist() {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("siteId", siteId);
      const response = await persistDemoSiteBrandingAction(
        { ok: true, message: "" },
        formData,
      );
      setResult(response);
    });
  }

  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950/30">
      <p className="text-sm text-amber-900 dark:text-amber-200">
        Branding is stored in memory only until the database column is added.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handlePersist}
          disabled={isPending}
          className="rounded-lg bg-amber-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-800 disabled:opacity-60 dark:bg-amber-200 dark:text-amber-950 dark:hover:bg-amber-100"
        >
          {isPending ? "Applying..." : "Persist branding to database"}
        </button>
        {result?.message ? (
          <p
            className={`text-sm ${result.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"}`}
          >
            {result.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}
