import { AppShell } from "@/components/app-shell";
import { canAccessAdmin, getAuthContext } from "@/lib/auth";
import { InviteMemberForm } from "@/components/invite-member-form";
import { MemberRoleForm } from "@/components/member-role-form";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const authContext = await getAuthContext();
  const authState = await auth();
  const hasAdminAccess = canAccessAdmin({
    clerkEnabled: authContext.clerkEnabled,
    isSignedIn: authContext.isSignedIn,
    role: authContext.role,
    email: authContext.email,
  });

  if (!hasAdminAccess) {
    redirect("/dashboard");
  }

  let members: Array<{
    userId: string;
    name: string;
    email: string;
    role: string;
  }> = [];
  let membersError: string | null = null;
  let invitations: Array<{
    id: string;
    email: string;
    role: string;
    status: string;
  }> = [];
  let invitationError: string | null = null;

  if (authState.orgId) {
    try {
      const client = await clerkClient();
      const membershipList = await client.organizations.getOrganizationMembershipList(
        {
          organizationId: authState.orgId,
          limit: 100,
        },
      );

      members = membershipList.data.map((membership) => {
        const first = membership.publicUserData?.firstName ?? "";
        const last = membership.publicUserData?.lastName ?? "";
        const name = `${first} ${last}`.trim() || "Unnamed user";
        return {
          userId: membership.publicUserData?.userId ?? "",
          name,
          email: membership.publicUserData?.identifier ?? "unknown",
          role: membership.role,
        };
      });

      const invitationsList =
        await client.organizations.getOrganizationInvitationList({
          organizationId: authState.orgId,
        });

      invitations = invitationsList.data.map((invite) => ({
        id: invite.id,
        email: invite.emailAddress,
        role: invite.role,
        status: invite.status ?? "pending",
      }));
    } catch (error) {
      membersError =
        error instanceof Error
          ? error.message
          : "Unable to load organization members.";
      invitationError =
        error instanceof Error
          ? error.message
          : "Unable to load organization invitations.";
    }
  } else {
    membersError =
      "No active Clerk organization selected. Create/select an organization in Clerk to manage user roles.";
    invitationError = membersError;
  }

  return (
    <AppShell
      title="Access Management"
      description="Manage team member roles from Clerk organization memberships."
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium">Session context</p>
        <dl className="mt-2 grid gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          <div className="flex justify-between">
            <dt>Clerk enabled</dt>
            <dd>{authContext.clerkEnabled ? "Yes" : "No (prototype mode)"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Signed in</dt>
            <dd>{authContext.isSignedIn ? "Yes" : "No"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>User</dt>
            <dd>{authContext.email ?? "n/a"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Organization ID</dt>
            <dd>{authContext.organizationId ?? "n/a"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Role</dt>
            <dd className="font-medium">{authContext.role}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Admin access</dt>
            <dd className="font-medium">{hasAdminAccess ? "Yes" : "No"}</dd>
          </div>
        </dl>
      </section>

      <InviteMemberForm />

      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
          Team members
        </p>
        {membersError ? (
          <p className="text-sm text-amber-700 dark:text-amber-300">{membersError}</p>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.userId}
                className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-700"
              >
                <div>
                  <p className="font-medium">{member.name}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {member.email}
                  </p>
                </div>
                <MemberRoleForm userId={member.userId} currentRole={member.role} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
          Pending invitations
        </p>
        {invitationError ? (
          <p className="text-sm text-amber-700 dark:text-amber-300">
            {invitationError}
          </p>
        ) : invitations.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            No pending invitations.
          </p>
        ) : (
          <div className="space-y-2">
            {invitations.map((invite) => (
              <div
                key={invite.id}
                className="flex items-center justify-between rounded-md border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700"
              >
                <span>{invite.email}</span>
                <span className="text-zinc-600 dark:text-zinc-300">
                  {invite.role} · {invite.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
