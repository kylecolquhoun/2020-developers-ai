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
2. Run locally:
   - `npm run dev`
3. Open:
   - `http://localhost:3000`

## Branding

- Logo file: `apps/web/public/logo.png`
- On dark backgrounds the logo is displayed with inversion (`dark:invert`) to keep high contrast.

## Branching

- `main` is protected and production-ready.
- Work happens via short-lived feature/fix/chore branches and pull requests.
