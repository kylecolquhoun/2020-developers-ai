"use client";

import { useMemo, useState } from "react";
import { useActionState } from "react";
import { createDemoSiteAction, type CreateDemoSiteFormState } from "@/app/sites/actions";
import { PersistBrandingButton } from "@/components/persist-branding-button";
import { SITE_TEMPLATES, suggestTemplateId } from "@/lib/site-templates/registry";
import type { Lead } from "@/lib/prototype-data";
import type { SiteTemplateId } from "@/lib/site-templates/types";

const initialState: CreateDemoSiteFormState = {
  ok: true,
  message: "",
  previewUrl: "",
};

type SiteBuilderFormProps = {
  leads: Lead[];
};

export function SiteBuilderForm({ leads }: SiteBuilderFormProps) {
  const [state, formAction, isPending] = useActionState(createDemoSiteAction, initialState);
  const [selectedLeadId, setSelectedLeadId] = useState(leads[0]?.id ?? "");

  const selectedLead = useMemo(
    () => leads.find((lead) => lead.id === selectedLeadId) ?? null,
    [leads, selectedLeadId],
  );

  const suggestedTemplate = selectedLead
    ? suggestTemplateId(selectedLead.category)
    : ("service-neo" as SiteTemplateId);

  const defaultServices =
    selectedLead?.category.toLowerCase().includes("plumb")
      ? "Emergency call-outs\nInstallations\nMaintenance plans\nFree quotes"
      : selectedLead?.category.toLowerCase().includes("dental")
        ? "Check-ups\nCosmetic dentistry\nHygiene\nEmergency care"
        : "Core service\nPremium package\nSame-week availability\nLocal support";

  if (leads.length === 0) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        Add leads in Lead Feed before generating a demo website.
      </p>
    );
  }

  return (
    <div className="grid gap-4">
    <form
      action={formAction}
      className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div>
        <h2 className="text-lg font-semibold">Generate web3 demo site</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Pick a lead to prefill scouting data, tune branding, and choose a preset. A logo is
          auto-generated if you leave logo URL blank.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Lead from scout feed</span>
          <select
            name="leadId"
            value={selectedLeadId}
            onChange={(event) => setSelectedLeadId(event.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
            required
          >
            {leads.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.businessName} · {lead.city} ({lead.category})
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium">Template</span>
          <select
            name="templateId"
            defaultValue={suggestedTemplate}
            key={suggestedTemplate}
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
            required
          >
            {SITE_TEMPLATES.map((template) => (
              <option key={template.id} value={template.id}>
                {template.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedLead ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
          Prefilled from lead: {selectedLead.businessName} · {selectedLead.category} ·{" "}
          {selectedLead.city}
          {selectedLead.email ? ` · ${selectedLead.email}` : ""} · score {selectedLead.score}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Tagline</span>
          <input
            name="tagline"
            placeholder={`Trusted ${selectedLead?.category ?? "service"} in ${selectedLead?.city ?? "your area"}`}
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">CTA label</span>
          <input
            name="ctaLabel"
            defaultValue="Book a free consultation"
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Primary color</span>
          <input
            name="primaryColor"
            type="color"
            defaultValue="#22d3ee"
            className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-transparent dark:border-zinc-700"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Accent color</span>
          <input
            name="accentColor"
            type="color"
            defaultValue="#a78bfa"
            className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 bg-transparent dark:border-zinc-700"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span className="font-medium">Logo URL (optional)</span>
          <input
            name="logoUrl"
            type="url"
            placeholder="https://..."
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Phone (optional)</span>
          <input
            name="phone"
            placeholder="01onal 234 5678"
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span className="font-medium">Services (one per line)</span>
          <textarea
            name="services"
            rows={4}
            defaultValue={defaultServices}
            key={defaultServices}
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          <span className="font-medium">About copy</span>
          <textarea
            name="about"
            rows={3}
            placeholder="Short company story and value proposition"
            className="rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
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
          {isPending ? "Generating..." : "Generate site"}
        </button>
      </div>

      {state.previewUrl ? (
        <a
          href={state.previewUrl}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Open live preview →
        </a>
      ) : null}
    </form>

    {state.needsBrandingMigration && state.siteId ? (
      <PersistBrandingButton siteId={state.siteId} />
    ) : null}
    </div>
  );
}
