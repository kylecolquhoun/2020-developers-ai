# 2020 Developers AI

Multi-user SaaS for discovering local businesses without websites, generating demo websites, drafting outreach emails, and preparing quotes.

## Project Structure

- `apps/web` - Next.js dashboard application
- `.github` - CI/CD workflows, issue templates, and PR standards
- `assets` - external or reference assets used during build

## Getting Started

1. Install dependencies:
   - `cd apps/web`
   - `npm install`
2. Configure environment:
   - copy `apps/web/.env.example` to `apps/web/.env.local`
   - add Clerk and Supabase keys when available
   - set `SITE_ADMIN_EMAILS` for emergency admin overrides
   - adjust monthly budget caps if needed (`BUDGET_CAP_*`)
3. Optional database bootstrap (Supabase SQL editor):
   - run `db/schema.sql`
   - run `db/rls.sql`
   - run `db/seeds.sql`
4. Run locally:
   - `npm run dev`
5. Open:
   - `http://localhost:3000`

If Supabase is not configured, the app automatically runs in prototype mode with seeded in-memory data.

## Live Mode Setup (Clerk + Supabase)

1. In Clerk dashboard, create an app and copy:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
2. In Supabase project settings/API, copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
3. Paste all values into `apps/web/.env.local`.
4. Run SQL files in order from the Supabase SQL editor:
   - `db/schema.sql`
   - `db/rls.sql`
   - `db/seeds.sql` (optional seed data)
5. Restart dev server: `npm run dev` from `apps/web`.
6. Open `/dashboard` and confirm the **Live setup checklist** shows all PASS (including `Usage counters table applied`).

## Branding

- Logo file: `apps/web/public/logo.png`
- On dark backgrounds the logo is displayed with inversion (`dark:invert`) to keep high contrast.

## Branching

- `main` is protected and production-ready.
- Work happens via short-lived feature/fix/chore branches and pull requests.

## Secrets Management

- Never commit secrets to git. Keep all runtime secrets in `apps/web/.env.local`.
- `.env` and `.env.*` are ignored by git at repo and app level.
- CI runs a secret scan workflow on every push/PR to `main`:
  - `.github/workflows/secret-scan.yml`
- Local pre-commit protection is available:
  - hook script: `.githooks/pre-commit`
  - scanner: `scripts/secret-precommit-check.mjs`
  - install once per clone with:
    - `git config core.hooksPath .githooks`
- If a secret is ever exposed:
  - rotate it immediately in Clerk/Supabase dashboards
  - remove it from git history if required
  - replace local values and restart the app
