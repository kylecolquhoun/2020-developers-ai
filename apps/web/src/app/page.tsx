import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Image
              className="dark:invert"
              src="/logo.png"
              alt="2020 Developers AI logo"
              width={36}
              height={36}
              priority
            />
            <div>
              <p className="text-sm font-semibold tracking-tight">
                2020 Developers AI
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Lead generation dashboard
              </p>
            </div>
          </div>
          <a
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
            href="#phase-0"
          >
            View roadmap
          </a>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            MVP foundation started
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Build websites for local businesses that do not have one yet
          </h1>
          <p className="mt-3 max-w-3xl text-zinc-600 dark:text-zinc-300">
            This app will let your team find website-less local businesses,
            generate ready-to-show demo sites, draft outreach emails, and send
            quotes from one shared SaaS dashboard.
          </p>
          <div className="mt-5">
            <Link
              href="/dashboard"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Open working prototype
            </Link>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold">Core modules</h2>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
              <li>Lead feed (no website filter + dedupe)</li>
              <li>Demo site generator (template + AI content)</li>
              <li>Outreach center (draft, send, track)</li>
              <li>Quote builder (proposal + pricing tiers)</li>
              <li>Admin access management (roles + invites)</li>
            </ul>
          </div>
          <div
            id="phase-0"
            className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <h2 className="text-lg font-semibold">Execution status</h2>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-300">
              <li>Done: Next.js app scaffolded in `apps/web`</li>
              <li>Done: Brand logo added with dark-mode invert</li>
              <li>Done: GitHub project and CI foundations</li>
              <li>Done: Multi-page dashboard prototype</li>
              <li>Next: Clerk auth + Supabase persistence</li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
