import { auth, currentUser } from "@clerk/nextjs/server";
import { env, isClerkConfigured, parseCommaSeparated } from "@/lib/env";

const DEFAULT_BOOTSTRAP_ADMIN_EMAILS = ["kylecolquhoun99@gmail.com"];
const BOOTSTRAP_ADMIN_EMAILS = new Set(
  parseCommaSeparated(env.siteAdminEmails).length > 0
    ? parseCommaSeparated(env.siteAdminEmails)
    : DEFAULT_BOOTSTRAP_ADMIN_EMAILS,
);

if (process.env.NODE_ENV === "production" && env.allowBootstrapAdminOverride) {
  console.warn(
    "ALLOW_BOOTSTRAP_ADMIN_OVERRIDE is enabled in production. Disable it after recovery.",
  );
}

export function isAdminRole(role: string | null | undefined): boolean {
  if (!role) {
    return false;
  }
  return role === "admin" || role.endsWith(":admin");
}

export function isBootstrapAdmin(email: string | null | undefined): boolean {
  if (!env.allowBootstrapAdminOverride) {
    return false;
  }
  const normalized = email?.toLowerCase();
  if (!normalized) {
    return false;
  }
  return BOOTSTRAP_ADMIN_EMAILS.has(normalized);
}

export function canAccessAdmin(input: {
  clerkEnabled: boolean;
  isSignedIn: boolean;
  role: string | null | undefined;
  email: string | null | undefined;
}): boolean {
  if (!input.clerkEnabled || !input.isSignedIn) {
    return true;
  }
  return isAdminRole(input.role) || isBootstrapAdmin(input.email);
}

export async function getAuthContext() {
  if (!isClerkConfigured) {
    return {
      clerkEnabled: false,
      isSignedIn: false,
      userId: null as string | null,
      email: null as string | null,
      organizationId: null as string | null,
      role: "prototype-admin",
    };
  }

  const authState = await auth();
  const signedIn = Boolean(authState.userId);
  const user = signedIn ? await currentUser() : null;

  return {
    clerkEnabled: true,
    isSignedIn: signedIn,
    userId: authState.userId ?? null,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    organizationId: authState.orgId ?? null,
    role: authState.orgRole ?? "member",
  };
}
