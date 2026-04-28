"use server";

import { revalidatePath } from "next/cache";
import { createDemoSite, createLead, getLeads } from "@/lib/data";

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

type CsvLeadRow = {
  businessName: string;
  category: string;
  city: string;
  email?: string;
};

function parseCsvRows(csvText: string): CsvLeadRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return [];
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const businessIdx = headers.findIndex((h) => h === "businessname" || h === "business_name" || h === "business");
  const categoryIdx = headers.findIndex((h) => h === "category");
  const cityIdx = headers.findIndex((h) => h === "city");
  const emailIdx = headers.findIndex((h) => h === "email");

  if (businessIdx < 0 || categoryIdx < 0 || cityIdx < 0) {
    return [];
  }

  const rows: CsvLeadRow[] = [];
  for (const line of lines.slice(1)) {
    const cols = line.split(",").map((c) => c.trim());
    const businessName = cols[businessIdx] ?? "";
    const category = cols[categoryIdx] ?? "";
    const city = cols[cityIdx] ?? "";
    const email = emailIdx >= 0 ? cols[emailIdx] ?? "" : "";

    if (!businessName || !category || !city) {
      continue;
    }

    rows.push({
      businessName,
      category,
      city,
      email: email || undefined,
    });
  }

  return rows;
}

export async function importLeadsCsvAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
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

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function pickTemplate(category: string): string {
  const normalized = category.toLowerCase();
  if (normalized.includes("plumb")) return "plumber-pro";
  if (normalized.includes("dental")) return "dental-clean";
  if (normalized.includes("land")) return "landscape-clean";
  if (normalized.includes("law")) return "law-modern";
  return "service-basic";
}

export async function generateDemoForLeadAction(formData: FormData): Promise<void> {
  const leadId = String(formData.get("leadId") ?? "").trim();
  const businessName = String(formData.get("businessName") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();

  if (!leadId || !businessName) {
    return;
  }

  const template = pickTemplate(category);
  const previewUrl = `https://${slugify(businessName)}.demo.2020developers.ai`;

  await createDemoSite({ leadId, template, previewUrl });
  revalidatePath("/sites");
  revalidatePath("/dashboard");
  revalidatePath("/leads");
}
