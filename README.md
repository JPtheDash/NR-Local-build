# National Review

A monorepo for the National Review website and Sanity CMS studio.

## Tech stack

- **Framework** — Next.js 16 (App Router, React 19, React Compiler, [Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents))
- **CMS** — Sanity v5 with `next-sanity` v13 (Live Content API, Cache Components-aware `sanityFetch`)
- **Styling** — Tailwind CSS 4
- **Testing** — Vitest, Storybook 10 (Playwright browser tests)
- **Language** — TypeScript 6
- **Package manager** — pnpm 10 (workspaces)

## Project structure

```
apps/
  web/          → Next.js frontend; mounts the Sanity Studio at /studio
  migrations/   → Sanity content migration scripts
packages/
  shared/       → Cross-workspace utilities (@nr/shared)
  sanity/       → Shared schema, GROQ queries, Studio config (@nr/sanity)
```

### `@nr/shared`

Pure helpers used by more than one workspace — no React, Next.js, or Sanity dependencies. Import via subpath exports (no barrel `index`):

```ts
import { isHttpUrl, isEmailAddress, toMailtoHref } from "@nr/shared/validation";
```

Add a dependency in the consuming `package.json`:

```json
"@nr/shared": "workspace:*"
```

New modules get their own file under `packages/shared/src/` and a matching export in `packages/shared/package.json` (e.g. `"./validation": "./src/validation.ts"`). CMS- or app-specific logic stays in `@nr/sanity` or `apps/*`, not here.

`@nr/shared/env/*` holds [t3-env](https://env.t3.gg) presets (`algoliaEnv()`, `recombeeEnv()`, `sanityEnv()`) shared by every app and package that reads those vars. Each preset validates its fields as optional; a consumer that requires a field re-declares it in its own `server` block (see `apps/web/src/env.ts`).

Tests live in `packages/shared` (`pnpm --filter @nr/shared test`); root `pnpm test` includes them.

The Sanity Studio is **embedded** in the Next.js app at `/studio`. There is no standalone Studio host — the same Studio ships with the web app and is deployed alongside it.

## Prerequisites

- Node 24 (see `.nvmrc`)
- pnpm 10 — `corepack enable` activates the version pinned in `package.json`

## Getting started

```sh
pnpm install
pnpm typegen     # Generate Sanity TypeScript types (required for the web app to typecheck)
```

`packages/sanity/sanity.types.ts` is generated and gitignored, so a fresh clone needs `pnpm typegen` once before the web app will compile.

```sh
pnpm prepare     # Installs pre-commit hooks for lint/format
```

### Environment variables

Env files live **only at the repo root** and are **never committed** — only the `.example` templates are source-controlled. Every app (web, migrations, algolia-scripts, recombee, the Sanity CLI) loads them through [dotenvx](https://dotenvx.com) via its package scripts, so one set of files configures the whole monorepo.

| File               | Purpose                                                                    | Source-controlled     |
| ------------------ | -------------------------------------------------------------------------- | --------------------- |
| `.env`             | Shared values + **all secrets** for every app                              | no — copy the example |
| `.env.development` | Development-only overrides (loaded by the default scripts)                 | no — copy the example |
| `.env.production`  | Production-data overrides (loaded by the `*:prod-data` scripts and builds) | no — copy the example |
| `.env*.example`    | Templates for the three files above                                        | yes                   |

To get started:

```sh
cp .env.example .env
cp .env.development.example .env.development
cp .env.production.example .env.production
```

then fill in the secrets in `.env` (non-secret defaults are already in the template). Precedence, highest first: **ambient/shell env → `.env.<environment>` → `.env`** — so CI and Vercel, which have no env files, are configured entirely by GitHub secrets and the Vercel dashboard.

**Canonical names.** `SANITY_PROJECT_ID` and `SANITY_DATASET` in `.env` are the single source of truth.

**Switching environments.** The default scripts run against the development dataset; each has a `:prod-data` variant that loads `.env.production` instead of `.env.development`:

```sh
pnpm dev                # development dataset
pnpm dev:prod-data      # production dataset
pnpm migrate:prod-data  # ⚠ writes to production — guarded by a confirm prompt
pnpm algolia:reindex-articles:prod-data  # ⚠ rebuilds the production index
```

Adding a new environment later (e.g. staging) is just a new `.env.<name>` file plus a script variant — no code changes.

Notes:

- Root env files are **not** hot-reloaded by `next dev` — restart the dev server after editing them.
- An empty value (`KEY=`) still counts as set and overrides defaults — comment out unused lines instead.
- `pnpm build` / `pnpm start` load `.env.production` locally, matching what production builds see.
- Set `SKIP_ENV_VALIDATION=true` to bypass env validation entirely (used in CI for lint/typecheck, where no real secrets are available). Tests never need this flag — they get hermetic default values from `apps/web/src/lib/test/env-defaults.ts` instead.

### Sanity data fetching

`apps/web` runs with Next.js [Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents) enabled, and `defineLive` is configured in `strict` mode (`apps/web/src/sanity/live.ts`). Published content is cached until a Sanity webhook calls `POST /api/revalidate` (no live connection for anonymous visitors). `<SanityLive>` and `<VisualEditing>` render only in draft mode, in `app/(app)/layout.tsx`; the embedded Studio lives under the `(studio)` route group so it doesn't share that layout. Conventions:

- **Use the right helper for each context.** All three live in `@/sanity/live`:
  - `sanityFetch` — for data rendered into the page or layout. Must be called inside a `'use cache'` boundary, with `perspective` and `stega` passed in as props (never hardcoded).
  - `sanityFetchStaticParams` — for `generateStaticParams` only. Hardcodes `perspective: "published"` / `stega: false` (the only legitimate place to do so; see below) and provides its own `'use cache'` boundary.
  - `sanityFetchMetadata` — for `generateMetadata`, `generateViewport`, `generateSitemaps`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, etc. Hardcodes `stega: false` (never wanted in metadata) but still takes `perspective` as a prop so Presentation Tool's content-release previewing flows through to `<title>`. Provides its own `'use cache'` boundary.
- **Three-layer pattern: Page → Dynamic → Cached.** Every route that should be statically prerendered uses the same shape:
  1. **Page (Layer 1)** — branches on `draftMode()`. Not `'use cache'`. On the published path, render the cached component directly with `perspective="published"` / `stega={false}` as literals. On the draft path, render `<Suspense fallback={…}><DynamicX params={params} /></Suspense>`.
  2. **Dynamic (Layer 2)** — awaits `params`, `cookies()`, `headers()` and `getRequestFetchOptions()` outside any cache boundary, then passes plain `{ perspective, stega }` props into Layer 3.
  3. **Cached (Layer 3)** — carries `'use cache'`, accepts only serializable props, calls `sanityFetch` with the `perspective` / `stega` it received.

  Examples: `app/(app)/page.tsx` (static route) and `app/(app)/article/[slug]/page.tsx` (dynamic route with `generateStaticParams`).

- **Never put `'use cache'` on the page/layout itself.** The top-level function awaits dynamic APIs (`params`, `cookies()`, etc.) which are forbidden inside `'use cache'`. Layer 3 carrying `'use cache'` is enough for the whole route to prerender into the static shell.
- **The draft branch always needs a `<Suspense>` boundary** (or a sibling `loading.tsx`), because Layer 2 awaits `cookies()` via `getRequestFetchOptions()` — a dynamic API that would otherwise block the static shell. Skipping it is the most common subtle bug.
- **Resolve request-time options outside `'use cache'`.** Use `getRequestFetchOptions()` from `@/sanity/live` to produce `{ perspective, stega }`, then pass them as serializable props into the cached component.
- **Hardcode `perspective` / `stega` only inside `sanityFetchStaticParams` and `sanityFetchMetadata`** — never inside a route-rendered cached component, or you'll silently break Visual Editing and content-release previewing. `defineLive`'s `strict: true` makes both props required at the type level.
- **`generateStaticParams` must return a non-empty array.** Cache Components rejects empty results with `EmptyGenerateStaticParamsError`. For CMS-driven routes where the dataset might legitimately be empty (preview branches, fresh CI sandboxes), emit a placeholder slug as a fallback — the cached component's `notFound()` will turn it into a prerendered 404. See `app/(app)/article/[slug]/page.tsx`.

**On-demand revalidation (published content).** Configure a Sanity webhook per dataset that posts to `https://<your-host>/api/revalidate` on create/update/delete. Use the same value for `SANITY_REVALIDATE_SECRET` in the webhook and in the repo-root `.env`. Example filter and projection for articles:

| Field        | Value                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| Filter       | `_type == "article"`                                                                                  |
| Projection   | see below — emits every live URL shape an article can render at, not just `/article/<slug>`           |
| HTTP method  | POST                                                                                                  |
| HTTP headers | `x-vercel-protection-bypass: <bypass-secret>` (required when Deployment Protection is on — see below) |
| Secret       | Same string as `SANITY_REVALIDATE_SECRET`                                                             |
| API version  | `v2021-03-25` or later                                                                                |

An article can be reachable at `/article/<slug>` (legacy), `/videos/<slug>`, `/podcasts/<series>/<slug>`, or `/<section>/<slug>` depending on `articleType` — revalidating only `/article/<slug>` misses the section/podcast/video variants most published articles actually live at. Use this projection so every shape gets invalidated together (`revalidatePath` on the original, un-rewritten path — proxy rewrites for the paywall's `/paywall/[ents]/...` tree are never valid revalidation targets, since on-demand ISR requests bypass the proxy entirely):

```groq
{
  "paths": select(
    defined(slug.current) =>
      ["/", "/article/" + slug.current]
      + select(
          articleType == "video" => ["/videos/" + slug.current],
          articleType == "podcast" && defined(podcastSeries->slug.current) =>
            ["/podcasts/" + podcastSeries->slug.current + "/" + slug.current],
          defined(section->slug.current) =>
            ["/" + section->slug.current + "/" + slug.current],
          []
        ),
    []
  )
}
```

See [Validating Sanity webhooks in Next.js](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs).

**Vercel Deployment Protection (automation bypass).** Preview and non-production deployments are often protected. Sanity webhooks (and other automation) cannot complete Vercel SSO, so they must use [Protection Bypass for Automation](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation):

1. In the Vercel project → **Settings** → **Deployment Protection** → **Protection Bypass for Automation**, click **Add Secret**. Generate a long random string (e.g. `openssl rand -base64 32`). Optionally mark one secret as **`VERCEL_AUTOMATION_BYPASS_SECRET`** so the same value is available to Vercel-hosted jobs and CI that call protected URLs.
2. Create **one webhook per protected host** (e.g. development preview URL vs production), each pointing at that host’s `/api/revalidate`.
3. On each Sanity webhook, under **HTTP headers**, add:
   - Name: `x-vercel-protection-bypass`
   - Value: the same secret you added in Vercel (not `SANITY_REVALIDATE_SECRET` — these are separate).
4. Confirm delivery in Sanity’s webhook **Attempts** log (401/403 often means a missing or wrong bypass header).

The Next.js app does not read the bypass secret; Vercel validates the header before the request reaches `/api/revalidate`. Do not commit the bypass value to git — store it in Vercel and in Sanity webhook config only (or your secrets manager).

For human preview (Presentation Tool, draft mode), team members typically authenticate through Deployment Protection directly; automation bypass is for machine callers such as Sanity webhooks.

### Sanity environments

The Studio is deployed as part of the Next.js app. Each long-lived branch points at a single Sanity dataset, following [Sanity's recommended pattern](https://www.sanity.io/learn/course/architecture-and-devops):

| Branch    | Dataset       | Studio URL                  |
| --------- | ------------- | --------------------------- |
| `develop` | `development` | _(develop deploy)_`/studio` |
| `main`    | `production`  | _(prod deploy)_`/studio`    |

Pull request previews inherit the upstream branch's dataset (a PR into `develop` writes to `development`). The Studio's bundled schema, however, always matches the PR's branch — so schema-level changes can be reviewed in the PR's preview without affecting production.

## Development

```sh
pnpm dev            # Next.js app + embedded Studio → http://localhost:3000 (Studio at /studio)
pnpm storybook      # Storybook
```

## Build & run

```sh
pnpm build          # Build all workspaces
pnpm start          # Start the Next.js production server
```

The Studio ships with the Next.js build — there is no separate deploy step. CORS for the Studio's hosted origin is auto-managed by the Sanity client when running on the same domain as `/studio`.

## Other scripts

```sh
pnpm test           # Run unit tests (web, @nr/shared, @nr/sanity)
pnpm test:watch     # Run unit tests in watch mode (TDD)
pnpm lint           # Lint the web app (ESLint)
pnpm typecheck      # Typecheck all workspaces (tsc --noEmit)
pnpm format         # Check formatting (Prettier)
pnpm format:fix     # Fix formatting
pnpm typegen        # Regenerate Sanity TypeScript types
```

## Figmagick

Figmagick is a Code & Theory developed tool for synchronizing Tailwind configuration from a CTDS-based Figma design system file. Figmagick is triggered automatically on push to a branch called `figmagick`. To trigger it, create this branch off of `develop`, await the Github Action to run (1-2 minutes), and then create a pull request from `figmagick` to `develop`.
