import { auth, currentUser } from "@clerk/nextjs/server";
import { env, isClerkConfigured, parseCommaSeparated } from "@/lib/env";

const BOOTSTRAP_ADMIN_EMAILS = new Set(parseCommaSeparated(env.siteAdminEmails));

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
  if (!input.clerkEnabled) {
    return true;
  }
  if (!input.isSignedIn) {
    return false;
  }
  return isAdminRole(input.role) || isBootstrapAdmin(input.email);
}

export type AppSession = Awaited<ReturnType<typeof getAuthContext>>;

export async function requireAppSession(): Promise<
  | { ok: true; session: AppSession }
  | { ok: false; message: string }
> {
  const session = await getAuthContext();
  if (session.clerkEnabled && !session.isSignedIn) {
    return { ok: false, message: "Sign in to continue." };
  }
  return { ok: true, session };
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
