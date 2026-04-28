"use server";

import { revalidatePath } from "next/cache";
import { createDemoSite } from "@/lib/data";

export async function createDemoSiteAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const leadId = String(formData.get("leadId") ?? "").trim();
  const template = String(formData.get("template") ?? "").trim();
  const previewUrl = String(formData.get("previewUrl") ?? "").trim();

  if (!leadId || !template || !previewUrl) {
    return { ok: false, message: "Lead, template, and preview URL are required." };
  }

  const result = await createDemoSite({ leadId, template, previewUrl });
  revalidatePath("/sites");
  revalidatePath("/dashboard");
  return result;
}
