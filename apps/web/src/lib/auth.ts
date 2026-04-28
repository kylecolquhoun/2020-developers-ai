import { auth, currentUser } from "@clerk/nextjs/server";
import { isClerkConfigured } from "@/lib/env";

export function isAdminRole(role: string | null | undefined): boolean {
  if (!role) {
    return false;
  }
  return role === "admin" || role.endsWith(":admin");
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
