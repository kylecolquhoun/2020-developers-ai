import { AppShell } from "@/components/app-shell";
import { getAuthContext, isSiteAdmin } from "@/lib/auth";
import { teamMembers } from "@/lib/prototype-data";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const auth = await getAuthContext();
  const canAccessAdmin =
    !auth.clerkEnabled ||
    !auth.isSignedIn ||
    isSiteAdmin({ role: auth.role, email: auth.email });

  if (!canAccessAdmin) {
    redirect("/dashboard");
  }

  return (
    <AppShell
      title="Access Management"
      description="Prototype role management panel. Clerk organizations and invite flows will replace this static table next."
    >
      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium">Session context</p>
        <dl className="mt-2 grid gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          <div className="flex justify-between">
            <dt>Clerk enabled</dt>
            <dd>{auth.clerkEnabled ? "Yes" : "No (prototype mode)"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Signed in</dt>
            <dd>{auth.isSignedIn ? "Yes" : "No"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>User</dt>
            <dd>{auth.email ?? "n/a"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Organization ID</dt>
            <dd>{auth.organizationId ?? "n/a"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Role</dt>
            <dd className="font-medium">{auth.role}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
          Team members
        </p>
        <div className="space-y-3">
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-700"
            >
              <div>
                <p className="font-medium">{member.name}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{member.email}</p>
              </div>
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium uppercase dark:bg-zinc-800">
                {member.role}
              </span>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
