# `@nr/migrations` — Target Authoring Rules

This app defines the National Review migration targets (`src/targets/*.ts`) and their
`*.extract.ts` / `*.transform.ts` / `*.config.ts` / `*.load.ts` files. The generic ETL
framework lives in `@nr/wordpress-to-sanity` — see its `AGENTS.md`.

## File layout & naming

One migration = one target file plus a co-located utils folder, all keyed off a single
lowercase target `name` (e.g. `section`, `topic`, `author`). Use the **singular** noun for
the Sanity document type the target owns.

```
src/
├─ targets/
│  ├─ index.ts            # ordered registry of every migration
│  └─ <name>.ts           # defineMigration({ name, title, extract, transform, load, documentType })
└─ utils/
   └─ <name>/
      ├─ <name>.config.ts     # TARGET_CONFIG const + <Name>ImportDocument type
      ├─ <name>.extract.ts    # export function extract(): MigrationExtractOptions
      ├─ <name>.transform.ts  # export function transform(item): <Name>ImportDocument | null
      └─ <name>.load.ts       # export async function load(input): Promise<MigrationLoadResult>
```

Rules:

- Files are named `<name>.<stage>.ts` — never `index.ts` (no barrel files) and never a
  different basename than the folder.
- Each stage file has **one** primary export with the exact name the framework expects:
  `extract`, `transform`, `load`. The config file exports `<NAME>_TARGET_CONFIG` and
  `<Name>ImportDocument`.
- The target file (`targets/<name>.ts`) is thin: import the stages and pass them to
  `defineMigration`. Don't put extract/transform logic here.
- `transform` and `load` are optional on `defineMigration`; a target may be extract-only.
  Set `documentType` (the Sanity document type name this target owns, e.g. `"person"`)
  whenever the target owns a document type — it's required for cleanup eligibility and
  image-field discovery. Targets pass a **string**, never the live schema object, so the
  migration CLI stays free of Studio/React code.

## Schema manifest dependency (cleanup)

Cleanup derives image-field paths from the extracted Sanity schema manifest
(`packages/sanity/schema.json`), passed once to `createMigrationClient({ schemaManifest })`
in `src/migrate.ts` via `@nr/sanity/schema-manifest`. That file is **generated** by
`sanity schema extract` (the `@nr/sanity` `typegen` script) and is git-ignored, so it must
exist before running `pnpm migrate` or typechecking — run `pnpm --filter @nr/sanity typegen`
first in a fresh checkout/CI.

## Registry & execution order

Every target is registered in `src/targets/index.ts` in the `migrations` array. **Array
order is execution order** — put a target before any target that references it, so the
referenced documents exist when the dependent target's strong references are strengthened
(e.g. `author` → `topic` → `section` → `article`). Cleanup runs in **reverse** order, so
this same ordering also makes dependency-safe deletes work.

## Authoring each stage

- **extract** — build the query/projection with `buildExtractSpec` and the framework's
  `ExtractSpec` types. Site specifics (post types, meta keys, taxonomy names, resolver
  shapes) live here, never in the framework package.
- **transform** — pure `(item) => <Name>ImportDocument | null`. Return `null` to skip an
  item (missing required source data, blacklisted, wrong shape) so the chunk continues.
  Throw only for genuinely unexpected data. Read fields with the framework accessors
  (`getPostField`, `getMetaField`, `getTermField`, `getMetaReferenceField`,
  `getProjectionValue`) — don't index into the raw item.
- **load** — almost always just delegates to `importToSanity(input)`; keep it that thin
  unless a target needs special load handling.
- **config** — see the import-document rules below.

## Import-document types are derived from the generated schema

The `*ImportDocument` type in each `*.config.ts` is the shape handed to `@sanity/import`
as NDJSON. **Derive it from the generated Sanity schema type — never hand-write the
document shape.**

```ts
// ✅ Do — derive from @nr/sanity/types
import type { Section } from "@nr/sanity/types";

export type SectionImportDocument = Omit<
  Section,
  "_createdAt" | "_updatedAt" | "_rev"
>;

// ❌ Don't — hand-write a shape that duplicates the schema
export type SectionImportDocument = {
  _type: "section";
  _id: string;
  title: string;
  slug: Slug;
  description?: string;
};
```

### Rules

1. **Always start from the generated type** in `@nr/sanity/types` (`Person`, `Section`,
   `Topic`, …) via `Omit<Schema, …>`. The generated type is the single source of truth;
   schema changes then flow through automatically.

2. **Omit the server-managed fields** every document has: `_createdAt`, `_updatedAt`,
   `_rev`. Keep `_id` and the `_type` literal — the transform sets both.

3. **Override a field only when its import representation genuinely differs** from the
   stored schema, and override with a shared type, not a hand-written one:
   - images → `SanityImportImage` (from `@nr/wordpress-to-sanity/transform`)
   - portable text → `PortableTextBlock[]` (from `@sanity/types`)
   - references in the NDJSON use `{ _type: "reference"; _ref: string; _key? }`
   - If the transform's value is already assignable to the generated field (e.g.
     `SanitySlug` → the schema's optional `Slug`, or a `string` → an optional
     `string`), **do not override it** — inherit it.

4. **Don't hardcode literal unions or nested object types that the schema already
   defines.** Derive them from the generated type instead:

   ```ts
   // ✅ Do
   type SocialMediaPlatform = NonNullable<SocialMediaAccount["platform"]>;

   // ❌ Don't
   type SocialMediaPlatform = "email" | "twitter" | "website";
   ```

5. **Required vs optional is not expressed in the type.** `sanity typegen` ignores
   `validation: Rule.required()`, so generated fields are optional. Do **not** re-declare
   fields as required to mirror schema validation — the transform guarantees values at
   runtime (throwing on missing required source data); the type stays as the schema
   generates it.

6. **Comments:** at most one brief line above the type stating the "why"
   (`// NDJSON import shape: generated schema type minus server-managed fields.`). No
   multi-line JSDoc restating the `Omit`.
