# PhishGuard

A cybersecurity SaaS platform for detecting phishing URLs, malicious emails, and tracking threat intelligence in real time.

## Run & Operate

- `pnpm --filter @workspace/phishguard run dev` — run the frontend (port auto-assigned)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — Supabase project credentials

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, Shadcn/Radix UI, Framer Motion, Recharts
- Auth: Supabase (`@supabase/supabase-js`) — email/password login and signup
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/phishguard/src/pages/` — all page components (Landing, Login, Signup, Dashboard, ScanUrl, ScanEmail, Threats, Analytics, Settings, Notifications)
- `artifacts/phishguard/src/contexts/AuthContext.tsx` — Supabase auth state
- `artifacts/phishguard/src/lib/supabase.ts` — Supabase client
- `artifacts/phishguard/src/components/LetterGlitch.tsx` — canvas-based glitch animation for hero
- `artifacts/api-server/src/routes/` — all API route handlers (scans, threats, dashboard, analytics, notifications, settings)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/db/src/schema/` — Drizzle table definitions (scans, threats, notifications, settings)

## Architecture decisions

- Supabase handles auth client-side; API routes accept `userId` as a query/body param (no server-side JWT verification on first build)
- URL and email threat scoring is heuristic-based (keyword/pattern matching) — designed to be swapped with a real threat intel API
- Threat intelligence feed is seeded with realistic-looking entries; can be expanded with external feeds (VirusTotal, PhishTank, etc.)
- All chart data comes from the same DB scan records — no separate analytics tables

## Product

- **Landing page**: LetterGlitch animated hero, feature highlights, CTAs
- **Authentication**: Supabase email/password login and signup
- **Dashboard**: Scan stats, trend charts, recent activity feed
- **URL Scanner**: Submit URLs for heuristic threat analysis, view history
- **Email Scanner**: Submit email content for phishing detection, view history
- **Threat Intelligence**: Filterable threat feed with severity/type filters, detail pages
- **Analytics**: Recharts trend charts, scan breakdowns, risk score
- **Notifications**: Notification list with read/unread states
- **Settings**: Alert preferences, theme, notification frequency

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any lib schema change, run `pnpm run typecheck:libs` before running artifact typechecks
- `@supabase/supabase-js` is in `devDependencies` of `@workspace/phishguard` (Vite bundles it at build time)
- `use-toast` hook lives at `@/hooks/use-toast`, not `@/components/ui/use-toast`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
