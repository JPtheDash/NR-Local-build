# `@nr/wordpress-to-sanity` — Keep It Generic

This package is a **reusable, project-agnostic** WordPress-to-Sanity migration framework. It is published/consumed as a library; the host application (e.g. `apps/migrations`) supplies all project specifics.

## Hard rule: no project-specific code in this package

Never hardcode anything tied to a particular site's content model:

- ❌ No specific meta keys (`slides`, `video-settings`, `corner-response-to`, `cover`, `featured-articles`, `sections`, `articles`, …)
- ❌ No specific post types, taxonomy names, field names, or output property names
- ❌ No National Review (or any client) domain concepts

Everything site-specific belongs in the host app's target configs (`*.extract.ts`, `*.transform.ts`), expressed through this package's **generic, config-driven** APIs.

## When a new content shape needs support

If a target needs to extract a shape the framework can't yet express (a new serialized layout, a new reference pattern), the fix is a **generic capability** on the extract/resolver API — described by structure, not by the meta key that motivated it. Ask: "would this option read naturally for an arbitrary WordPress site?" If it only makes sense for one client's data, it's in the wrong layer.

- Add the capability to `src/db/wp-meta-resolvers.ts` / `wp-meta-resolver-types.ts` (or the relevant generic module), named for what it does structurally.
- Validate inputs at the boundary (column/key allowlists; bind values, never interpolate identifiers).
- Document it in `README.md` with placeholder examples (`gallery`, `settings`, `related_post`), never a client's real keys.

## Examples in docs/tests

Use neutral placeholders. WordPress-core identifiers (`_thumbnail_id`, `_wp_attached_file`, `category`, `post_title`) are fine because they're universal; client meta keys are not.
