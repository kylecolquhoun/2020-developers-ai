import { env } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase-server";

type MetricName =
  | "leads_created"
  | "demo_sites_created"
  | "outreach_drafts_created"
  | "quotes_created";

type BudgetResult = {
  ok: boolean;
  message: string;
};

const fallbackCounters = new Map<string, number>();

function currentPeriodStart(): string {
  const now = new Date();
  const period = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return period.toISOString();
}

function getLimit(metric: MetricName): number {
  const defaults: Record<MetricName, number> = {
    leads_created: 800,
    demo_sites_created: 120,
    outreach_drafts_created: 400,
    quotes_created: 300,
  };

  const overrideMap: Record<MetricName, string | undefined> = {
    leads_created: env.budgetCapLeadsPerMonth,
    demo_sites_created: env.budgetCapDemoSitesPerMonth,
    outreach_drafts_created: env.budgetCapOutreachDraftsPerMonth,
    quotes_created: env.budgetCapQuotesPerMonth,
  };

  const parsed = Number.parseInt(overrideMap[metric] ?? "", 10);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return defaults[metric];
}

function fallbackKey(organizationId: string, metric: MetricName): string {
  return `${organizationId}:${metric}:${currentPeriodStart()}`;
}

export async function enforceBudgetLimit(
  organizationId: string,
  metric: MetricName,
): Promise<BudgetResult> {
  const limit = getLimit(metric);
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const key = fallbackKey(organizationId, metric);
    const count = fallbackCounters.get(key) ?? 0;
    if (count >= limit) {
      return {
        ok: false,
        message: `Monthly limit reached for ${metric}.`,
      };
    }
    fallbackCounters.set(key, count + 1);
    return { ok: true, message: "Budget check passed." };
  }

  const periodStart = currentPeriodStart();

  const { data: existing, error: readError } = await supabase
    .from("usage_counters")
    .select("id,current_count")
    .eq("organization_id", organizationId)
    .eq("metric", metric)
    .eq("period_start", periodStart)
    .maybeSingle();

  if (readError) {
    const key = fallbackKey(organizationId, metric);
    const count = fallbackCounters.get(key) ?? 0;
    if (count >= limit) {
      return {
        ok: false,
        message: `Monthly limit reached for ${metric}.`,
      };
    }
    fallbackCounters.set(key, count + 1);
    return { ok: true, message: "Budget check passed in fallback mode." };
  }

  const nextCount = (existing?.current_count ?? 0) + 1;
  if (nextCount > limit) {
    return {
      ok: false,
      message: `Monthly limit reached for ${metric} (${limit}).`,
    };
  }

  const payload = {
    organization_id: organizationId,
    metric,
    period_start: periodStart,
    current_count: nextCount,
    max_allowed: limit,
  };

  const { error: upsertError } = await supabase
    .from("usage_counters")
    .upsert(payload, {
      onConflict: "organization_id,metric,period_start",
    });

  if (upsertError) {
    return {
      ok: false,
      message: `Unable to update usage counter for ${metric}.`,
    };
  }

  return { ok: true, message: "Budget check passed." };
}
