# AZZA — Your friends. Your secrets. Your Christmas.

**Production Domain:** [https://useazza.tech](https://useazza.tech)

Azza is a mobile-first social Christmas web application built with Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL, and Satori/Resvg. It delivers two core experiences:

1. **Anonymous Secret Gift Exchange** — Create a group of 3+ friends, share a private invite link on WhatsApp, let each participant submit one private gift request, and cryptographically assign every buyer another participant's gift without ever revealing who requested it.
2. **Friendship Awards** — Frictionless, zero-registration card studio with 14 curated funny & positive templates, live preview, high-resolution `1080×1350` (4:5) and `1080×1920` (9:16) PNG export, public Open Graph share pages, and prefilled WhatsApp sharing.

---

## Tech Stack

- **Runtime / Package Manager:** Bun (`1.3+`) / Node.js (`22+`)
- **Framework:** Next.js 16 (App Router, Route Handlers under `/api/v1`)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide icons, bundled local typography (`Noto Serif` + `Inter`)
- **Database:** PostgreSQL (`pg` driver in staging/production; `@electric-sql/pglite` supported as a zero-config local/test fallback)
- **Image Rendering:** Satori + `@resvg/resvg-js`
- **Validation & Testing:** Zod, Vitest

---

## Local Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

For local development with an external PostgreSQL instance:

```env
APP_ENV=development
APP_BASE_URL=http://localhost:3000
PUBLIC_ASSET_BASE_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/azza
SESSION_SECRET=dev-session-secret-at-least-32-chars-long
INVITE_TOKEN_SECRET=dev-invite-secret-at-least-32-chars-long
```

> **Zero-config local fallback:** If you don't have a local PostgreSQL server running yet, set `DATABASE_URL=pglite://./.azza-data/pg` (or leave `DATABASE_URL` unset in `development`) to run PostgreSQL 16 embedded via PGlite. Staging and production strictly require a real PostgreSQL `DATABASE_URL` and strong 32+ byte secrets.

### 3. Run database migrations & seed templates

```bash
bun run db:migrate
bun run db:seed
```

### 4. Start the development server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Scripts & Testing

```bash
bun run typecheck   # TypeScript strict check
bun run lint        # ESLint check
bun run test        # Unit, privacy, concurrency, and PNG rendering tests
bun run build       # Production Next.js build
bun run start       # Start production server
```

---

## Architecture & Privacy Guarantees

- **Server-only cryptographic derangement** (`src/lib/assignment-engine.ts`): Uses `node:crypto` `randomInt` (CSPRNG) Fisher–Yates shuffle with a randomized non-zero cyclic-shift fallback, verifying 1-to-1 bijection and zero self-assignments before commit.
- **Transactional locking & idempotency** (`src/services/groups.ts`): `POST /api/v1/groups/:id/start` locks the `groups` row with `SELECT ... FOR UPDATE`, validates `n >= 3` active members and 100% request completion, persists unique-constrained `gift_assignments`, and returns the existing state idempotently on retries or concurrent calls.
- **Strict DTO privacy** (`GET /api/v1/groups/:id/my-assignment`, `GET /api/v1/groups/:id/me`): Buyers receive only the assigned gift's title, description, preferences, and optional links—never requester name, member ID, or request ID. Hosts see member readiness booleans, never gift contents or mappings.
- **HttpOnly session cookies**: Membership tokens (`azza_sid`) are high-entropy random tokens stored HMAC-hashed at rest and issued via `HttpOnly`, `SameSite=Lax`, `Secure` (in staging/production) cookies.
- **SSRF & XSS safety**: User-supplied product/reference URLs are validated to `http:` / `https:` only and never fetched server-side. Award text and gift inputs are rendered strictly as text.
- **Search indexing protection**: `/g/*` routes return `X-Robots-Tag: noindex, nofollow, noarchive` headers, `<meta name="robots" content="noindex, nofollow" />`, and are disallowed in `robots.txt`.

---

## Operational Support Runbook

- **Disable a reported award share page:** Inspect `award_reports` joined with `awards` in PostgreSQL, then run:
  ```sql
  UPDATE awards SET status = 'disabled' WHERE share_slug = '<slug>';
  ```
- **Cancel an open group:** The host can cancel directly from `/g/:groupId/dashboard`, or support can run:
  ```sql
  UPDATE groups SET status = 'cancelled', updated_at = NOW() WHERE id = '<group-uuid>' AND status = 'open';
  ```
- **Stuck assignment recovery:** If a group ever fails mid-transition outside a rollback, inspect `groups.status` and `gift_assignments` count. Because `startGroupExchange` executes inside a single SQL transaction, failed starts roll back cleanly to `open`. Never manually inspect or disclose `gift_assignments` mappings to participants.
- **Health & readiness probes:**
  - `GET /api/v1/health` — Liveness probe
  - `GET /api/v1/ready` — Readiness probe verifying PostgreSQL connectivity

---

## Production Deployment Checklist (`https://useazza.tech`)

1. Provision a managed PostgreSQL 15+ database (e.g. Neon, Supabase, RDS) with automated daily backups and point-in-time recovery enabled.
2. Configure production environment variables (never commit `.env`):
   - `APP_ENV=production`
   - `APP_BASE_URL=https://useazza.tech`
   - `PUBLIC_ASSET_BASE_URL=https://useazza.tech`
   - `DATABASE_URL=<production-postgres-url>`
   - `SESSION_SECRET=<openssl rand -hex 32>`
   - `INVITE_TOKEN_SECRET=<openssl rand -hex 32>`
   - `NEXT_PUBLIC_SUPPORT_EMAIL=hello@useazza.tech`
3. Run migrations & seed against staging first, then production:
   ```bash
   bun run db:migrate
   bun run db:seed
   ```
4. Deploy the Next.js application (e.g. Vercel or Node/Bun container behind HTTPS) and configure custom domain DNS (`useazza.tech` + `www.useazza.tech` canonical redirect to `https://useazza.tech`).
5. Verify `/api/v1/health`, `/api/v1/ready`, `/sitemap.xml`, `/robots.txt`, live 3-person gift exchange privacy, and PNG award download + WhatsApp preview on a real mobile device.
6. Remove any pre-launch test groups or test awards before public announcement.
