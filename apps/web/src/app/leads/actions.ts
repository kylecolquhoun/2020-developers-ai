"use server";

import { revalidatePath } from "next/cache";
import Papa from "papaparse";
import { requireAppSession } from "@/lib/auth";
import { createDemoSite, createLead, getLeadById, getLeads } from "@/lib/data";
import { buildSiteConfigFromLead } from "@/lib/site-templates/build-config";

export async function createLeadAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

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

type CsvLeadRow = {
  businessName: string;
  category: string;
  city: string;
  email?: string;
};

function parseCsvRows(csvText: string): CsvLeadRow[] {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (parsed.errors.length > 0) {
    return [];
  }

  const headers = parsed.meta.fields ?? [];
  const hasBusinessHeader = headers.some(
    (header) =>
      header === "businessname" ||
      header === "business_name" ||
      header === "business",
  );
  if (!hasBusinessHeader || !headers.includes("category") || !headers.includes("city")) {
    return [];
  }

  return parsed.data
    .map((row) => {
      const businessName = (row.businessname || row.business_name || row.business || "").trim();
      const category = (row.category || "").trim();
      const city = (row.city || "").trim();
      const email = (row.email || "").trim();
      return { businessName, category, city, email: email || undefined };
    })
    .filter((row) => row.businessName && row.category && row.city);
}

export async function importLeadsCsvAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const file = formData.get("csvFile");
  if (!(file instanceof File)) {
    return { ok: false, message: "Please select a CSV file." };
  }

  const raw = await file.text();
  const parsedRows = parseCsvRows(raw);
  if (parsedRows.length === 0) {
    return {
      ok: false,
      message:
        "No valid rows found. Required headers: businessName, category, city (optional: email).",
    };
  }

  const existing = await getLeads();
  const existingKeys = new Set(
    existing.map((lead) =>
      `${lead.businessName.toLowerCase()}|${lead.city.toLowerCase()}`,
    ),
  );

  const localSeen = new Set<string>();
  let imported = 0;
  let skipped = 0;
  let failed = 0;

  for (const row of parsedRows) {
    const key = `${row.businessName.toLowerCase()}|${row.city.toLowerCase()}`;
    if (existingKeys.has(key) || localSeen.has(key)) {
      skipped += 1;
      continue;
    }

    const result = await createLead(row);
    if (result.ok) {
      imported += 1;
      localSeen.add(key);
    } else {
      failed += 1;
    }
  }

  revalidatePath("/leads");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: `Import complete: ${imported} imported, ${skipped} skipped, ${failed} failed.`,
  };
}

export async function generateDemoForLeadAction(formData: FormData): Promise<void> {
  const session = await requireAppSession();
  if (!session.ok) {
    return;
  }

  const leadId = String(formData.get("leadId") ?? "").trim();

  if (!leadId) {
    return;
  }

  const lead = await getLeadById(leadId);
  if (!lead) {
    return;
  }

  const siteConfig = buildSiteConfigFromLead({ lead });
  await createDemoSite({ leadId, siteConfig });
  revalidatePath("/sites");
  revalidatePath("/dashboard");
  revalidatePath("/leads");
}
