import { isSupabaseConfigured } from "@/lib/env";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { cache } from "react";

let supabaseMarkedUnavailable = false;

export function isSupabaseNetworkError(message: string | undefined): boolean {
  if (!message) {
    return false;
  }
  const normalized = message.toLowerCase();
  return (
    normalized.includes("fetch failed") ||
    normalized.includes("network") ||
    normalized.includes("econnrefused") ||
    normalized.includes("enotfound") ||
    normalized.includes("abort")
  );
}

export function markSupabaseUnavailable(reason?: string): void {
  if (!supabaseMarkedUnavailable) {
    console.warn(
      "Supabase unreachable; using prototype data fallback until the dev server restarts.",
      reason ?? "",
    );
  }
  supabaseMarkedUnavailable = true;
}

export function isSupabaseUnavailable(): boolean {
  return supabaseMarkedUnavailable;
}

export function shouldUseSupabaseData(): boolean {
  return isSupabaseConfigured && !supabaseMarkedUnavailable;
}

export const probeSupabaseReachability = cache(async (): Promise<boolean> => {
  if (!isSupabaseConfigured || supabaseMarkedUnavailable) {
    return false;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return false;
  }

  const { error } = await supabase.from("organizations").select("id").limit(1);
  if (error && isSupabaseNetworkError(error.message)) {
    markSupabaseUnavailable(error.message);
    return false;
  }

  return !error;
});
