# Influbee Admin — Vercel Deployment Guide

This app is a Next.js 16 project deployed on Vercel. It uses three environments:

- Development: local machine (`next dev`) and Vercel Development env
- Preview (Staging): all non-production Vercel deployments, including the `staging` branch
- Production: `main` (or configured production) branch on Vercel

Per your requirement, Development and Staging use the same backend API values.

---

## 1) Link the Project (one-time)

```bash
cd influbee-frontend
vercel link --project influbee-admin
```

If prompted, select the existing Vercel scope/org and project or create one named `influbee-admin`.

> Tip: If the CLI isn’t installed, `npm i -g vercel`.

---

## 2) Environment Variables

Only `NEXT_PUBLIC_API_URL` is required by the app today. We derive `NEXT_PUBLIC_APP_ENV` from Vercel/NODE_ENV automatically, but you may set it explicitly if desired.

Set variables in Vercel with the correct scopes:

```bash
# Development (local + Vercel Dev)
vercel env add NEXT_PUBLIC_API_URL development   # paste: https://api-staging.influbee.in/api/v1

# Preview (all non-prod deployments, including the staging branch)
vercel env add NEXT_PUBLIC_API_URL preview       # paste: https://api-staging.influbee.in/api/v1

# Production
vercel env add NEXT_PUBLIC_API_URL production    # paste your prod API, e.g. https://api.influbee.in/api/v1
```

Keep your local `.env.local` in sync:

```bash
vercel env pull .env.local
```

A template is provided at `influbee-admin/.env.example`.

---

## 3) Branch Strategy (recommended)

- `main` → Production
- `staging` → Preview (treat as Staging)
- Any PR/feature branch → Preview (ephemeral)

Optional (recommended): In Vercel Project Settings → Git → Branch Aliases, add an alias for the `staging` branch. Attach a domain like `admin-staging.<your-domain>` to this alias in Project Settings → Domains.

---

## 4) Build & Deploy

CI builds are automatic when pushing to GitHub/GitLab/Bitbucket if the repo is connected to the Vercel project. Otherwise, trigger manually:

```bash
# From influbee-admin
vercel --prod        # production deploy from the current branch
vercel               # preview deploy
```

---

## 5) Local Development

```bash
cd influbee-admin
cp .env.example .env.local   # then fill values OR run: vercel env pull .env.local
npm install                  # or pnpm i
npm run dev
```

By default, if `NEXT_PUBLIC_API_URL` is not set, the app falls back to `http://localhost:3000/api/v1`.

---

## 6) Observability (optional)

- Enable Vercel Web Analytics (already imported via `@vercel/analytics`).
- Add a Preview domain for staging and protect with password if needed (Project Settings → Security).

---

## 7) Troubleshooting

- Env not applied? Ensure the variable is set for the right scope (Development/Preview/Production) and redeploy.
- Mixed API URLs? Check client bundles: only `NEXT_PUBLIC_*` vars are exposed to the browser.
- Type errors on env? See `lib/env.ts` — variables are validated with Zod.

### Login calls hitting the wrong API or failing CORS

- Symptom: On `admin.stagging.influbee.in`, the login request goes to `https://api.influbee.in/api/v1/auth/login` (prod) instead of staging, or the browser shows a CORS error.
- Fix Preview env var:
  - Ensure Preview scope has `NEXT_PUBLIC_API_URL=https://api-staging.influbee.in/api/v1`
  - `vercel env ls` and `vercel env pull .env.local` to confirm locally
  - Redeploy Preview: `vercel --yes`
- Map staging domain to Preview:
  - Vercel Dashboard → Project Settings → Domains → set `admin.stagging.influbee.in` to Preview or branch alias `staging`
  - Or CLI after DNS verification: `vercel alias set <preview-url> admin.stagging.influbee.in`
- Backend CORS (if calling prod API from admin domains):
  - Backend now supports `CORS_ALLOWED_ORIGINS` (comma‑separated)
  - Production example: `https://influbee.in,https://admin.influbee.in`
  - Staging example: `https://admin.stagging.influbee.in`
  - Update AWS Secrets Manager for the environment and redeploy the backend
