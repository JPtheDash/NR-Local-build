# `@nr/migrations`

WordPress-to-Sanity migration **application**. This package registers content targets, validates environment, and delegates all pipeline orchestration to [`@nr/wordpress-to-sanity`](../wordpress-to-sanity/README.md).

Run migrations with `pnpm migrate`. Every run is a **dry run by default**; pass `--apply` to write to Sanity.

---

## Role in the stack

| Layer     | Package                         | Responsibility                                                                              |
| --------- | ------------------------------- | ------------------------------------------------------------------------------------------- |
| App       | `@nr/migrations` (this package) | Target definitions, per-target ETL logic, env loading, Sanity schema references for cleanup |
| Framework | `@nr/wordpress-to-sanity`       | CLI, Temporal workflows, MySQL extract, transform/load plumbing, cleanup orchestration      |

The app is intentionally thin. Adding a new content type does not require changes to the framework.

---

## App architecture

```
migrate.ts          Entrypoint — loads env, creates the migration client, starts CLI
    │
    ├── env.ts      Validates Sanity, MySQL, and optional workflow/pipeline settings
    │
    ├── targets/    One module per migration target (registry + definitions)
    │   └── index   Ordered list of all targets; order controls execution sequence
    │
    └── utils/      Per-target ETL implementations, grouped by target slug
        └── <target>/
            ├── <target>.extract    Required — describes what to pull from WordPress
            ├── <target>.transform  Optional — maps extracted items to Sanity documents
            └── <target>.load       Optional — custom load behaviour (defaults provided)
```

**Execution flow**

1. `migrate.ts` builds a migration client with the validated environment and the ordered target registry.
2. The framework CLI prompts (or flags) select an operation and targets.
3. For each target, the framework runs a durable workflow: plan chunks → extract → transform → load (stages present depend on what the target exports).
4. Progress and failures are reported in the terminal; optional NDJSON artifacts are written under `data/<target>/` when persistence is enabled.

Put **dependency targets first** in the registry (e.g. a referenced entity before the content that references it). The framework runs targets in registry order when `all` is selected.

### Migration client

The app entrypoint loads env, passes the target registry to the framework, and starts the CLI:

```ts
// src/migrate.ts
import { createMigrationClient } from "@nr/wordpress-to-sanity/core";

import {
  getWordPressToSanityEnvironment,
  loadMigrationsPackageEnvFiles,
} from "@/env";
import { migrations } from "@/targets";

loadMigrationsPackageEnvFiles();

const client = createMigrationClient({
  environment: getWordPressToSanityEnvironment(),
  migrations,
});

await client.run(); // interactive; pass process.argv for flag-driven runs
```

---

## What you implement per target

| Piece             | Location                           | Purpose                                                                                     |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| Target definition | `targets/<slug>.ts`                | Wires extract/transform/load (and optional Sanity schema for cleanup) via `defineMigration` |
| Extract           | `utils/<slug>/<slug>.extract.ts`   | Returns an extract spec — post-centric or term-centric — using framework types              |
| Transform         | `utils/<slug>/<slug>.transform.ts` | Maps one extracted item to one or more Sanity documents                                     |
| Load              | `utils/<slug>/<slug>.load.ts`      | Overrides default Sanity import when needed                                                 |
| Registry entry    | `targets/index.ts`                 | Export the target in the ordered `migrations` array                                         |

Targets without `transform` run extract-only (useful for inspection). Targets with `transform` and a `schema` are eligible for the cleanup operation.

Extract specs, transform helpers, and load utilities come from the framework's public exports (`core`, `extract`, `transform`, `load`). See the [framework README](../wordpress-to-sanity/README.md) for **usage examples** and pipeline internals.

---

## Adding a target

1. Add extract (and optionally transform/load) under `utils/<slug>/`.
2. Wire them in `targets/<slug>.ts` via `defineMigration`.
3. Append the target to `migrations` in `targets/index.ts` — after any targets it depends on.
4. Smoke-test with `--limit` before a full run.

No CLI, workflow, or framework code changes are required.

```ts
// src/utils/my-target/my-target.extract.ts
import {
  buildExtractSpec,
  type ExtractQuery,
} from "@nr/wordpress-to-sanity/extract";

const query = {
  filter: { postType: "custom-post-type" },
} satisfies ExtractQuery;

export function extract() {
  return buildExtractSpec({ query });
}
```

```ts
// src/utils/my-target/my-target.transform.ts
import {
  deriveDocumentId,
  getPostField,
  getWpPostId,
  type WpExtractItem,
} from "@nr/wordpress-to-sanity/transform";

export function transform(item: WpExtractItem) {
  return {
    _id: deriveDocumentId("my-target", String(getWpPostId(item))),
    _type: "myDocument",
    title: getPostField(item, "post_title"),
  };
}
```

```ts
// src/targets/my-target.ts
import { defineMigration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/my-target/my-target.extract";
import { transform } from "@/utils/my-target/my-target.transform";

export const myTarget = defineMigration({
  name: "my-target",
  title: "My Target",
  extract,
  transform,
  // schema — Sanity defineType document; required for cleanup
});
```

```ts
// src/targets/index.ts
import type { Migration } from "@nr/wordpress-to-sanity/core";

import { myTarget } from "@/targets/my-target";

export const migrations: readonly Migration[] = [
  // ...existing targets,
  myTarget,
]; // order = execution order
```

---

## Environment

Env vars come from the repo-root `.env` (see the root README "Environment variables" section; copy `.env.example` to `.env` and fill in values before running). `SANITY_PROJECT_ID` / `SANITY_DATASET` / `SANITY_API_WRITE_TOKEN` are the same canonical Sanity vars every other app reads — no migrations-specific aliases. `pnpm migrate` runs against the development dataset; `pnpm migrate:prod-data` targets production.

| Group    | Variables                                                       | Notes                                                                        |
| -------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Sanity   | `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_API_WRITE_TOKEN` | Token needs write access for apply mode                                      |
| MySQL    | `SANITY_MIGRATION_DB_*`                                         | WordPress source database                                                    |
| Workflow | `WORKFLOW_ADDRESS`, `WORKFLOW_NAMESPACE`, `WORKFLOW_TASK_QUEUE` | Optional; unset uses an embedded Temporal server for the run                 |
| Pipeline | `SANITY_MIGRATION_PERSIST_PIPELINE_DATA`                        | When `true`, writes per-chunk NDJSON under `data/<target>/`; default `false` |

Invalid required values fail fast with a clear error.

---

## CLI usage

| Intent                      | Command pattern                                    |
| --------------------------- | -------------------------------------------------- |
| Interactive picker          | `pnpm migrate`                                     |
| Import one target (dry run) | `pnpm migrate import --targets <slug>`             |
| Import several targets      | `pnpm migrate import --targets <slug-a>,<slug-b>`  |
| Cap row count (smoke test)  | `pnpm migrate import --targets <slug> --limit <n>` |
| Apply to Sanity             | add `--apply`                                      |
| Cleanup a target (dry run)  | `pnpm migrate cleanup --targets <slug>`            |

Common flags: `--batch-size`, `--max-parallel-chunks`, `--limit`, `--confirm` (skip production prompt). Defaults are set on the migration client; flags override per run.

---

## Scripts

```sh
pnpm migrate                              # CLI entrypoint
pnpm --filter @nr/migrations typecheck    # Typecheck the app
```
