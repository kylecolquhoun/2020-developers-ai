"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { canAccessAdmin, requireAppSession } from "@/lib/auth";

export async function updateMemberRoleAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const userId = String(formData.get("userId") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const allowedRoles = new Set(["org:admin", "org:member"]);

  if (!userId || !allowedRoles.has(role)) {
    return { ok: false, message: "Invalid membership update request." };
  }

  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const canManage = canAccessAdmin({
    clerkEnabled: session.session.clerkEnabled,
    isSignedIn: session.session.isSignedIn,
    role: session.session.role,
    email: session.session.email,
  });

  if (!canManage) {
    return { ok: false, message: "You do not have permission to update roles." };
  }

  const authState = await auth();
  if (!authState.orgId) {
    return { ok: false, message: "No active organization selected in Clerk." };
  }

  try {
    const client = await clerkClient();
    await client.organizations.updateOrganizationMembership({
      organizationId: authState.orgId,
      userId,
      role,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Role update failed.";
    return { ok: false, message };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Member role updated." };
}

export async function inviteMemberAction(
  _prevState: { ok: boolean; message: string },
  formData: FormData,
) {
  const emailAddress = String(formData.get("emailAddress") ?? "")
    .trim()
    .toLowerCase();
  const role = String(formData.get("role") ?? "").trim();
  const allowedRoles = new Set(["org:admin", "org:member"]);

  if (!emailAddress || !allowedRoles.has(role)) {
    return { ok: false, message: "Valid email and role are required." };
  }

  const session = await requireAppSession();
  if (!session.ok) {
    return { ok: false, message: session.message };
  }

  const canManage = canAccessAdmin({
    clerkEnabled: session.session.clerkEnabled,
    isSignedIn: session.session.isSignedIn,
    role: session.session.role,
    email: session.session.email,
  });

  if (!canManage) {
    return { ok: false, message: "You do not have permission to invite members." };
  }

  const authState = await auth();
  if (!authState.orgId) {
    return { ok: false, message: "No active organization selected in Clerk." };
  }

  try {
    const client = await clerkClient();
    await client.organizations.createOrganizationInvitation({
      organizationId: authState.orgId,
      emailAddress,
      role,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create invitation.";
    return { ok: false, message };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Invitation sent." };
}
