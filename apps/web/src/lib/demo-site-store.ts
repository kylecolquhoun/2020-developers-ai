import { demoSites as seedDemoSites } from "@/lib/prototype-data";
import type { DemoSite } from "@/lib/prototype-data";
import type { SiteConfig } from "@/lib/site-templates/types";

const runtimeSites: DemoSite[] = [];
const runtimeConfigs = new Map<string, SiteConfig>();

export function addRuntimeDemoSite(site: DemoSite, config: SiteConfig): void {
  runtimeSites.unshift(site);
  runtimeConfigs.set(site.id, config);
}

export function getRuntimeSiteConfig(siteId: string): SiteConfig | undefined {
  return runtimeConfigs.get(siteId);
}

export function listPrototypeDemoSites(): DemoSite[] {
  return [...runtimeSites, ...seedDemoSites];
}
