import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import { canAccessAdmin, getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { isSupabaseUnavailable, probeSupabaseReachability } from "@/lib/supabase-health";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/leads", label: "Lead Feed" },
  { href: "/sites", label: "Site Manager" },
  { href: "/outreach", label: "Outreach Center" },
  { href: "/quotes", label: "Quote Generator" },
];

type AppShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export async function AppShell({ title, description, children }: AppShellProps) {
  if (isSupabaseConfigured) {
    await probeSupabaseReachability();
  }
  const auth = await getAuthContext();
  const canSeeAdmin = canAccessAdmin({
    clerkEnabled: auth.clerkEnabled,
    isSignedIn: auth.isSignedIn,
    role: auth.role,
    email: auth.email,
  });
  const roleBadge = auth.clerkEnabled
    ? auth.isSignedIn
      ? auth.role
      : "signed-out"
    : "prototype-admin";

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Image
              className="dark:invert"
              src="/logo.png"
              alt="2020 Developers AI logo"
              width={34}
              height={34}
              priority
            />
            <div>
              <p className="text-sm font-semibold">2020 Developers AI</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Local business growth engine
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <p className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
              {roleBadge}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-6 px-6 py-6 md:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-lg px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {item.label}
              </Link>
            ))}
            {canSeeAdmin ? (
              <Link
                href="/admin"
                className="block rounded-lg px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Access Admin
              </Link>
            ) : null}
          </nav>
        </aside>

        <main className="space-y-4">
          {isSupabaseConfigured && isSupabaseUnavailable() ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
              Supabase is configured but unreachable, so this session is using prototype
              data. Update <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> in{" "}
              <code className="font-mono">apps/web/.env.local</code> from your Supabase
              project settings, then restart the dev server.
            </div>
          ) : null}
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h1 className="text-2xl font-semibold">{title}</h1>
            {description ? (
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                {description}
              </p>
            ) : null}
          </section>
          {children}
        </main>
      </div>
    </div>
  );
}
