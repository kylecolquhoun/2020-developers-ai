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
5. Run verification query pack:
   - `db/verify.sql`
   - confirm RLS is enabled and review policies/grants output
6. Restart dev server: `npm run dev` from `apps/web`.
7. Open `/dashboard` and confirm the **Live setup checklist** shows all PASS.

## Branding

- Logo file: `apps/web/public/logo.png`
- On dark backgrounds the logo is displayed with inversion (`dark:invert`) to keep high contrast.

## Branching

- `main` is protected and production-ready.
- Work happens via short-lived feature/fix/chore branches and pull requests.

## Secrets Management

- Never commit secrets to git. Keep all runtime secrets in `apps/web/.env.local`.
- `.env` and `.env.*` are ignored by git at repo and app level.
- Keep `ALLOW_BOOTSTRAP_ADMIN_OVERRIDE=false` in production. Enable only as temporary break-glass recovery.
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

## Deployment Readiness Smoke Test

- Clerk:
  - user can sign in and lands on app routes
  - target org is selected and admin can open `/admin`
- Admin:
  - invite flow sends an org invitation
  - member role update works for `org:member` and `org:admin`
- Leads:
  - create lead manually
  - import CSV with mixed duplicates and confirm summary counts
  - generate site from a lead and see it in `/sites`
- Outreach/Quotes:
  - outreach subject auto-fills if left blank
  - quote form presets appear and submit works
- Safety:
  - run `db/verify.sql` and review policies/grants
  - `npm run lint` and `npm run build` both pass
