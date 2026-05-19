"use server";

import { revalidatePath } from "next/cache";
import { requireAppSession } from "@/lib/auth";
import { createQuote } from "@/lib/data";

export async function createQuoteAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const leadId = String(formData.get("leadId") ?? "").trim();
  const packageName = String(formData.get("packageName") ?? "").trim();
  const amountRaw = String(formData.get("amountGbp") ?? "").trim();
  const amountGbp = Number.parseInt(amountRaw, 10);

  if (!leadId || !packageName || Number.isNaN(amountGbp) || amountGbp <= 0) {
    return { ok: false, message: "Lead, package, and valid amount are required." };
  }

  const result = await createQuote({ leadId, packageName, amountGbp });
  revalidatePath("/quotes");
  revalidatePath("/dashboard");
  return result;
}
