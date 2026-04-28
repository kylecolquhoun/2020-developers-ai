"use server";

import { revalidatePath } from "next/cache";
import { createOutreach } from "@/lib/data";

export async function createOutreachAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const leadId = String(formData.get("leadId") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();

  if (!leadId || !subject) {
    return { ok: false, message: "Lead and subject are required." };
  }

  const result = await createOutreach({ leadId, subject });
  revalidatePath("/outreach");
  revalidatePath("/dashboard");
  return result;
}
