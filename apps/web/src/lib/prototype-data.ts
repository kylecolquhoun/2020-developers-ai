export type Lead = {
  id: string;
  businessName: string;
  category: string;
  city: string;
  website: string | null;
  email: string | null;
  score: number;
  status: "new" | "site_ready" | "contacted" | "quoted";
};

import type { SiteConfig } from "@/lib/site-templates/types";

export type DemoSite = {
  id: string;
  leadId: string;
  template: string;
  previewUrl: string;
  status: "building" | "ready";
  siteConfig?: SiteConfig;
};

export type Outreach = {
  id: string;
  leadId: string;
  subject: string;
  status: "draft" | "sent" | "opened";
};

export type Quote = {
  id: string;
  leadId: string;
  packageName: string;
  amountGbp: number;
  status: "draft" | "sent" | "accepted";
};

export const leads: Lead[] = [
  {
    id: "lead_001",
    businessName: "CityFlow Plumbing",
    category: "Plumber",
    city: "London",
    website: null,
    email: "hello@cityflowplumbing.co.uk",
    score: 86,
    status: "site_ready",
  },
  {
    id: "lead_002",
    businessName: "SmileBright Dental",
    category: "Dental",
    city: "Manchester",
    website: null,
    email: "info@smilebrightdental.co.uk",
    score: 79,
    status: "contacted",
  },
  {
    id: "lead_003",
    businessName: "GreenOak Landscapes",
    category: "Landscaping",
    city: "Leeds",
    website: null,
    email: null,
    score: 67,
    status: "new",
  },
];

export const demoSites: DemoSite[] = [
  {
    id: "site_001",
    leadId: "lead_001",
    template: "trades-pro",
    previewUrl: "/preview/site_001",
    status: "ready",
  },
  {
    id: "site_002",
    leadId: "lead_003",
    template: "landscape-aura",
    previewUrl: "/preview/site_002",
    status: "building",
  },
];

export const outreach: Outreach[] = [
  {
    id: "outreach_001",
    leadId: "lead_001",
    subject: "I built a website demo for CityFlow Plumbing",
    status: "opened",
  },
  {
    id: "outreach_002",
    leadId: "lead_002",
    subject: "Quick website prototype for SmileBright Dental",
    status: "sent",
  },
];

export const quotes: Quote[] = [
  {
    id: "quote_001",
    leadId: "lead_001",
    packageName: "Growth Package",
    amountGbp: 899,
    status: "sent",
  },
  {
    id: "quote_002",
    leadId: "lead_002",
    packageName: "Starter Package",
    amountGbp: 499,
    status: "draft",
  },
];

export const teamMembers = [
  { id: "usr_001", name: "Kyle (Admin)", email: "kyle@2020developers.ai", role: "admin" },
  { id: "usr_002", name: "Maya", email: "maya@2020developers.ai", role: "manager" },
  { id: "usr_003", name: "Jordan", email: "jordan@2020developers.ai", role: "agent" },
];
