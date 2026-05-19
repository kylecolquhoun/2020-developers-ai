"use client";

import { useActionState } from "react";
import { updateMemberRoleAction } from "@/app/admin/actions";

const initialState = { ok: true, message: "" };

type MemberRoleFormProps = {
  userId: string;
  currentRole: string;
};

export function MemberRoleForm({ userId, currentRole }: MemberRoleFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateMemberRoleAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <select
        name="role"
        defaultValue={currentRole}
        className="rounded-md border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
        disabled={isPending}
      >
        <option value="org:member">Member</option>
        <option value="org:admin">Admin</option>
      </select>
      <button
        type="submit"
        disabled={isPending}
        className="rounded-md border border-zinc-300 px-2 py-1 text-xs font-medium transition hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        {isPending ? "Saving..." : "Save"}
      </button>
      {state.message ? (
        <span
          className={`text-xs ${state.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
        >
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
