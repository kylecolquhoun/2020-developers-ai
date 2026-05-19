"use client";

import { useActionState } from "react";
import { inviteMemberAction } from "@/app/admin/actions";

const initialState = { ok: true, message: "" };

export function InviteMemberForm() {
  const [state, formAction, isPending] = useActionState(
    inviteMemberAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold">Invite member</h2>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <input
          name="emailAddress"
          type="email"
          placeholder="name@company.com"
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          required
        />
        <select
          name="role"
          defaultValue="org:member"
          className="rounded-md border border-zinc-300 px-2 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          <option value="org:member">Member</option>
          <option value="org:admin">Admin</option>
        </select>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isPending ? "Inviting..." : "Send invite"}
        </button>
      </div>
      {state.message ? (
        <p
          className={`text-sm ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
