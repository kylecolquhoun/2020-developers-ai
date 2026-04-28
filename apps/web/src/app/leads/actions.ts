"use server";

import { revalidatePath } from "next/cache";
import { createLead } from "@/lib/data";

export async function createLeadAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const businessName = String(formData.get("businessName") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  if (!businessName || !category || !city) {
    return { ok: false, message: "Business name, category, and city are required." };
  }

  const result = await createLead({
    businessName,
    category,
    city,
    email: email || undefined,
  });

  revalidatePath("/leads");
  revalidatePath("/dashboard");
  return result;
}
