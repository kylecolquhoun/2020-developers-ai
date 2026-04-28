import { auth, currentUser } from "@clerk/nextjs/server";
import { isClerkConfigured, parseCommaSeparated } from "@/lib/env";

const DEFAULT_ADMIN_EMAIL_ALLOWLIST = new Set(["kylecolquhoun99@gmail.com"]);

export function isAdminRole(role: string | null | undefined): boolean {
  if (!role) {
    return false;
  }
  return role === "admin" || role.endsWith(":admin");
}

export function isSiteAdmin(input: {
  role: string | null | undefined;
  email: string | null | undefined;
}): boolean {
  if (isAdminRole(input.role)) {
    return true;
  }

  const email = input.email?.toLowerCase();
  if (!email) {
    return false;
  }

  const configuredAdmins = new Set(parseCommaSeparated(process.env.SITE_ADMIN_EMAILS ?? ""));
  const allowlist =
    configuredAdmins.size > 0 ? configuredAdmins : DEFAULT_ADMIN_EMAIL_ALLOWLIST;

  return allowlist.has(email);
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
