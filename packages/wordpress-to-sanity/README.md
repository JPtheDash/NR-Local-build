# `@nr/wordpress-to-sanity`

Reusable WordPress-to-Sanity migration **framework**. A host application registers content targets via `createMigrationClient`; this package provides the CLI, durable workflow orchestration, MySQL extract pipeline, Sanity import/load, and cleanup.

---

## Public exports

Import only from these paths. Internal `#/` modules are not supported.

| Export      | Purpose                                                                  |
| ----------- | ------------------------------------------------------------------------ |
| `core`      | `createMigrationClient`, `defineMigration`, environment and target types |
| `extract`   | `buildExtractSpec`, extract query types                                  |
| `transform` | Extract item accessors, HTML→blocks, document ID and image helpers       |
| `load`      | `importToSanity` and load input/result types                             |

TypeScript surfaces the full API on each export. The usage section below covers what target authors need in practice.

---

## Usage

### 1. Bootstrap the client

The host app loads environment variables, builds an ordered target registry, and starts the CLI:

```ts
import { createMigrationClient } from "@nr/wordpress-to-sanity/core";

import { environment } from "./env";
import { migrations } from "./targets";

const client = createMigrationClient({
  environment,
  migrations,
  tuning: { chunkSize: 10_000, parallelism: 4 }, // optional
});

await client.run(); // interactive CLI; pass argv for non-interactive
```

`MigrationEnvironment` must include validated Sanity, MySQL, and workflow settings. The framework reads these at runtime — target `extract()` functions must stay pure (no env access).

### 2. Register targets

Each target is a `defineMigration` call. Array order in the registry is execution order when `all` is selected.

```ts
import { defineMigration } from "@nr/wordpress-to-sanity/core";
import type { Migration } from "@nr/wordpress-to-sanity/core";

import { extract } from "@/utils/my-target/my-target.extract";
import { transform } from "@/utils/my-target/my-target.transform";

export const myTarget = defineMigration({
  name: "my-target",
  title: "My Target",
  extract,
  transform,
  // load — omit to use framework default
  // schema — Sanity defineType document; required for cleanup
});

export const migrations: readonly Migration[] = [myTarget];
```

### 3. Extract (post-centric)

`extract()` returns `buildExtractSpec(spec)`. The framework runs all MySQL queries — the function only describes what to pull. A spec has two parts:

| Part         | Runs during            | Use for                                                                                                                                                                  |
| ------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `query`      | SQL extraction         | Relationships the database can address directly: columns, postmeta, taxonomy, **`metaReferences`** (a postmeta value that _is_ another post's ID, e.g. `_thumbnail_id`). |
| `projection` | After rows are fetched | Relationships that need application-level decoding before resolution: **`metaResolvers`** that unserialize a PHP blob, then resolve the post IDs found inside it.        |

Rule of thumb: if the foreign key is a plain postmeta value, use `query.select.metaReferences`. If the foreign keys are buried inside a serialized structure (a slideshow, a repeater field), use `projection.metaResolvers` — the query layer cannot `SELECT` IDs out of a serialized blob.

```ts
import {
  buildExtractSpec,
  type ExtractSpec,
} from "@nr/wordpress-to-sanity/extract";

const spec = {
  query: {
    filter: { postType: "custom-post-type", postStatus: "publish" },
    select: {
      meta: { keys: ["_thumbnail_id"] as const },
      // SQL-addressable: the meta value is the referenced post's ID.
      metaReferences: [
        { fromMetaKey: "_thumbnail_id", as: "thumbnail" },
      ] as const,
    },
  },
} satisfies ExtractSpec;

export function extract() {
  return buildExtractSpec(spec);
}
```

`select` **narrows** what comes back — it never gates a whole category. Post columns, postmeta, and taxonomy are always fetched; provide `post` / `meta` / `taxonomy` to restrict the columns / keys / fields, and omit any (or the entire `select`) to get all of that category. `metaReferences` is the exception: it's a relation, resolved only when listed.

To target specific posts, add `matches` to the filter — a record keyed by allowlisted `wp_posts` columns, each mapping to an `IN (...)` allowlist of values. Columns are ANDed, values within a column are `OR`ed, and it all ANDs with `postType` / `postStatus`:

```ts
filter: { postTypes: ["post"], matches: { ID: ["123", "456"] } }
filter: {
  postTypes: ["post"],
  matches: { post_name: ["slug-a", "slug-b"] },
}
```

#### Projection — resolving serialized meta

`projection.metaResolvers` decode a serialized postmeta value and project it onto each item. A resolver is generic — no field name or output shape is hardcoded — and **the decoded value's own shape decides the output**: a list (sequential PHP array) becomes an array of entries; a single object (associative array) becomes one flat object. You don't declare which; the framework detects it.

Every resolver output is grouped under a single **`projection`** key on the item — `item.projection.<as>` — keeping the projection layer separate from the query-layer keys (`post`, `meta`, `taxonomy`, `metaReferences`). Read these values in a transform with `getProjectionValue(item, "<as>")`.

Each resolver shares the same source/target naming as `metaReferences`: `fromMetaKey` is the parent postmeta key to read, `as` is the output property (defaults to `fromMetaKey`). `fields` picks scalar keys from each decoded object (`as` defaults to `field`; falsy values — `false`, `0`, `""`, `"0"`, null — are skipped, and an entry with nothing left is dropped). `references` resolve keys whose values are post ID(s) to nested `{ post, meta, taxonomy }` items. At least one of `fields` / `references` is required.

A reference is flexible about where the ID lives:

- `field` names the decoded key holding the ID; **omit `field`** when the decoded value _is_ the ID (a list of bare IDs, or one ID per repeated row).
- the value may be a **single ID** (→ one nested item) or an **array of IDs** (→ an array of nested items).
- `as` defaults to `field`; it's required only when an entry carries more than one value (multiple references, or references alongside `fields`).

A resolver with **a single reference and no `fields`** collapses — the resolved item(s) are emitted directly, with no wrapper key, exactly like `metaReferences`.

A **list** value decodes to an array, so the output is an array — each entry projected through the same `fields` + `references`:

```ts
const spec = {
  query: {
    filter: { postType: "custom-post-type", postStatus: "publish" },
    select: { meta: { keys: ["gallery"] as const } },
  },
  projection: {
    metaResolvers: [
      {
        fromMetaKey: "gallery", // also the output key by default
        fields: [{ field: "caption" }], // scalar entry fields, copied through
        references: [
          {
            field: "image_id", // entry field whose value is a post ID
            as: "image",
            select: {
              post: { columns: ["post_excerpt"] as const },
              meta: { keys: ["_wp_attached_file"] as const },
            },
          },
        ],
      },
    ],
  },
} satisfies ExtractSpec;
// → item.projection.gallery = [{ caption, image: { post, meta } }, ...]
```

A **single-object** value decodes to an associative array, so the output is one flat object. Use several `references` when one object points at multiple posts:

```ts
{
  fromMetaKey: "cover",
  as: "cover",
  fields: [{ field: "credit" }],
  references: [
    { field: "image_id", as: "image", select: { post: { columns: ["post_excerpt"] as const } } },
    { field: "story_id", as: "story", select: { post: { columns: ["post_title"] as const } } },
  ],
}
// → item.projection.cover = { credit, image: { post }, story: { post } }
```

A single reference with no fields **collapses**, and an array-valued reference yields an array:

```ts
// the decoded value is { post_ids: [12, 34, 56] }
{
  fromMetaKey: "group",
  references: [{ field: "post_ids", select: { post: { columns: ["post_title"] as const } } }],
}
// → item.projection.group = [{ post }, { post }, { post }]   (collapsed; one per ID)
```

```ts
// the decoded value is a list of bare IDs: [12, 34, 56] — no field needed
{
  fromMetaKey: "featured",
  references: [{ select: { post: { columns: ["post_title"] as const } } }],
}
// → item.projection.featured = [{ post }, { post }, { post }]
```

WordPress stores **repeated meta** as multiple rows with the same key. `multiple: true` reads every row (not just the first); each row's value is one entry and the output is always an array:

```ts
// 27 rows, meta_key "links", each meta_value a single post ID
{
  fromMetaKey: "links",
  multiple: true,
  references: [{ select: { post: { columns: ["post_title"] as const } } }],
}
// → item.projection.links = [{ post }, { post }, ... ]   (one per row)
```

A reference `select` may also request `taxonomy` on the linked post, just like the item-level `select.taxonomy`. Omit `fields` to project all allowlisted term fields. Add `types` to fetch only terms from those taxonomy types (`WHERE tt.taxonomy IN (...)`); omit it to fetch terms from every taxonomy the post belongs to.

```ts
references: [
  {
    field: "related_id",
    as: "related",
    select: {
      post: { columns: ["post_title", "post_name"] as const },
      taxonomy: {
        types: ["category"] as const, // only category terms
        fields: ["name", "slug"] as const,
      },
    },
  },
];
// → related: { post, taxonomy: [{ name, slug }, ...] } (categories only)
```

The same `types` filter is available on the item-level `select.taxonomy`.

A reference resolves **post** IDs by default. To resolve **taxonomy term** IDs instead (a serialized value holding `wp_terms` `term_id`s), use `term` rather than `select` — they're mutually exclusive. The resolved value is a flat term record of the requested fields:

```ts
// the decoded value is { section: [4767, 4768, …] } (section-taxonomy term IDs)
{
  fromMetaKey: "sections",
  references: [
    {
      field: "section",
      term: { fields: ["name", "slug", "taxonomy"] as const }, // omit → all term fields
    },
  ],
}
// → item.projection.sections = [{ name, slug, taxonomy }, ...]   (collapsed; one per term ID)
```

### 4. Extract (term-centric)

Set `filter.taxonomy` and **do not** set `postType` / `postTypes`. Use `select.term.fields` for allowlisted term columns.

```ts
import {
  buildExtractSpec,
  type ExtractQuery,
} from "@nr/wordpress-to-sanity/extract";

const query = {
  filter: { taxonomy: "my-taxonomy" },
  select: {
    term: { fields: ["term_id", "name", "slug", "description"] as const },
  },
} satisfies ExtractQuery;

export function extract() {
  return buildExtractSpec({ query });
}
```

### 5. Transform

Map one extracted item to one Sanity document. Use transform helpers to read fields safely.

```ts
import type { WpExtractItem } from "@nr/wordpress-to-sanity/transform";
import {
  deriveDocumentId,
  getPostField,
  getWpPostId,
  createSanitySlug,
} from "@nr/wordpress-to-sanity/transform";

export function transform(item: WpExtractItem) {
  const id = getWpPostId(item);
  const title = getPostField(item, "post_title");

  return {
    _id: deriveDocumentId("my-target", String(id)),
    _type: "myDocument",
    title,
    slug: createSanitySlug(getPostField(item, "post_name") ?? String(id)),
  };
}
```

For term-centric targets, use `getWpTermId` and `getTermField` instead of the post equivalents.

### 6. Load (optional)

Omit `load` on the target to use the framework default. Provide a custom `load` only when import behaviour must differ:

```ts
import {
  importToSanity,
  type MigrationLoadInput,
} from "@nr/wordpress-to-sanity/load";

export async function load(input: MigrationLoadInput) {
  return importToSanity(input);
}
```

### 7. Cleanup eligibility

Targets with both `transform` and a Sanity `schema` (`defineType` document) appear in the cleanup operation. The framework walks `schema` fields to find image assets to delete.

### 8. Run from the CLI

After `client.run()`, the framework exposes `import` and `cleanup` operations:

```sh
<bin>                          # interactive picker
<bin> import --targets my-target
<bin> import --targets a,b --limit 100
<bin> import all --apply
<bin> cleanup --targets my-target --apply
```

`<bin>` is the host app's CLI script name. Dry run is the default; `--apply` writes to Sanity or performs deletions.

---

## Architecture

```
App entry (createMigrationClient + run)
    │
    ▼
CLI (prompts, flags, operation routing)
    │
    ▼
Workflow runtime (Temporal — embedded or external)
    │
    ├── Parent workflow per target
    │     ├── Plan chunks (count + batch math)
    │     └── Run chunk children in parallel waves
    │
    └── Per-chunk child workflow
          ├── Extract activity   → stream rows from MySQL, emit NDJSON items
          ├── Transform activity → map items to Sanity documents (optional)
          └── Load activity      → import NDJSON to Sanity (optional)
```

**Cleanup operation** follows a similar chunked pattern: plan → fetch documents by type → collect linked assets → delete in batches. Requires targets that export both `transform` and a Sanity `schema` (for image-field discovery).

**Dry run** executes extract and transform (and simulates load progress where applicable) without writing to Sanity. **Apply mode** performs real imports and deletions.

---

## Folder layout

```
src/
├── client/           Migration client, target validation, pipeline tuning defaults
├── cli/              Oclif commands, prompts, flags, operation runners, progress UI
│   └── commands/     `run`, `import`, `cleanup` entry commands
├── workflow/         Temporal workflows, worker, client, chunk planning, progress stores
│   └── activities/   Side-effecting units: plan, extract, transform, load, cleanup steps
├── etl/              Extract spec builder, chunk streaming, NDJSON serialization, messages
├── db/               MySQL pool, allowlisted columns, post/term extract queries, meta resolvers
├── sanity/           Sanity client, import, cleanup, skipped-asset reporting
├── portable-text/    WordPress HTML → Portable Text blocks
├── media/            WordPress uploads URL resolution
├── wp-extract/       Shared field accessors for extracted items (public via transform export)
└── public/           Curated re-exports for the `transform` package export
```

### Folder roles

| Folder           | Role                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `client/`        | `createMigrationClient` wires env, registry, and tuning; `defineMigration` validates target shape; `client-context` holds the active client for CLI/worker |
| `cli/`           | User-facing surface: target/operation selection, prod safety, batch-size overrides, hands off to import or cleanup runners                                 |
| `workflow/`      | Durable orchestration — chunk waves, failure isolation, deterministic replay; activities are the only place that touches MySQL or Sanity                   |
| `etl/`           | Extract spec vocabulary (`ExtractQuery`, post vs term filters), streaming extract/transform per chunk, pipeline progress copy                              |
| `db/`            | Defensive SQL — allowlisted columns, parameterized queries, keyset pagination, batched `IN` lookups for meta/taxonomy/references                           |
| `sanity/`        | `@sanity/import` integration, deterministic IDs, cleanup plan derivation from schema, asset deletion                                                       |
| `portable-text/` | HTML DOM walk and block conversion for rich text fields                                                                                                    |
| `media/`         | Resolves media URLs relative to configured WordPress uploads base                                                                                          |
| `wp-extract/`    | Type-safe getters over post-centric and term-centric extract items                                                                                         |
| `public/`        | Stable transform export surface without exposing `#/` internals                                                                                            |

---

## Operations

| Operation | Purpose                                    | Target requirements                               |
| --------- | ------------------------------------------ | ------------------------------------------------- |
| `import`  | Extract → transform → load pipeline        | `extract` required; `transform` / `load` optional |
| `cleanup` | Remove imported documents and owned assets | `transform` + `schema` required                   |

Both operations support interactive and flag-driven selection, `--limit`, configurable chunk size and parallelism, and production-dataset confirmation in apply mode.

---

## Extract modes

The unified extract spec supports two filter shapes:

- **Post-centric** — rows from `wp_posts`, with optional postmeta, assigned taxonomy, and meta-references to other posts.
- **Term-centric** — rows from `wp_terms` / `wp_term_taxonomy` for taxonomy-as-document migrations.

The filter discriminant selects the streaming path; targets use the same `buildExtractSpec` entry point for both.

Each spec also splits into a **`query`** layer (resolved in SQL) and an optional **`projection`** layer (resolved in-process after extraction — `metaResolvers` for serialized meta). See [§3](#3-extract-post-centric) for when to use each.

---

## Workflow engine

Uses [Temporal](https://temporal.io/) for crash-safe, retryable execution. By default the CLI starts an embedded server for the run. Point `WORKFLOW_ADDRESS` at a standalone server (e.g. local dev UI on port 8233) for inspectable history and per-chunk retry.

Chunk parallelism runs in fixed waves so workflow code stays deterministic. Failed chunks are reported without aborting sibling chunks.

---

## Pipeline tuning

Defaults (overridable per client and per CLI flag):

| Setting     | Default     | Purpose                    |
| ----------- | ----------- | -------------------------- |
| Chunk size  | 10,000 rows | Records per extract batch  |
| Parallelism | 4           | Concurrent chunks per wave |

MySQL sub-batching inside a chunk (meta/taxonomy `IN` queries) uses a separate, smaller batch size independent of workflow chunk size.

---

## Scripts

```sh
pnpm --filter @nr/wordpress-to-sanity typecheck
```
