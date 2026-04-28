"use server";

import { revalidatePath } from "next/cache";
import { createOutreach, getDemoSites, getLeads } from "@/lib/data";

export async function createOutreachAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const leadId = String(formData.get("leadId") ?? "").trim();
  let subject = String(formData.get("subject") ?? "").trim();

  if (!leadId) {
    return { ok: false, message: "Lead is required." };
  }

  if (!subject) {
    const leads = await getLeads();
    const lead = leads.find((item) => item.id === leadId);
    const demoSites = await getDemoSites();
    const demo = demoSites.find((item) => item.leadId === leadId);
    subject = lead
      ? `I built a website demo for ${lead.businessName}${demo ? ` - ${demo.previewUrl}` : ""}`
      : "Quick website demo built for your business";
  }

  const result = await createOutreach({ leadId, subject });
  revalidatePath("/outreach");
  revalidatePath("/dashboard");
  return result;
}
