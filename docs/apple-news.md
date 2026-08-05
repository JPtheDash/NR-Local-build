# Apple News Publishing

Port of the [Publish to Apple News](https://github.com/alleyinteractive/apple-news) WordPress plugin to this Sanity + Next.js stack. Articles are converted from Portable Text to [Apple News Format](https://developer.apple.com/documentation/apple_news/apple_news_format) (ANF) and pushed to the Apple News Publisher API.

## Setup

### 1. Credentials

Create an API key in [News Publisher](https://www.icloud.com/newspublisher/) (or via your channel's `.papi` config file) and set these environment variables for `apps/web`:

| Variable                 | Source                                                                          |
| ------------------------ | ------------------------------------------------------------------------------- |
| `APPLE_NEWS_CHANNEL_ID`  | Channel UUID from the `.papi` file                                              |
| `APPLE_NEWS_API_KEY_ID`  | API key ID                                                                      |
| `APPLE_NEWS_API_SECRET`  | API key secret (base64, used as the HMAC signing key)                           |
| `SANITY_API_WRITE_TOKEN` | Sanity token with write access — used to store publish state back onto articles |

All are optional at boot; the integration reports "not configured" until they are present.

### 2. Sanity webhook (automatic publishing)

Automatic publish/update/delete mirrors the plugin's autosync settings. Create a GROQ-powered Sanity webhook (Manage → API → Webhooks) with:

- **URL**: `<site origin>/api/apple-news/webhook`, HTTP method `POST`
- **Trigger on**: create, update, and delete
- **Secret**: the same value as the existing revalidate webhook (`SANITY_REVALIDATE_SECRET`)
- **Drafts**: leave excluded (the default) — the route operates on published documents
- **Filter**:

```groq
coalesce(after()._type, before()._type) == "article"
```

- **Projection**:

```groq
{
  "_id": coalesce(after()._id, before()._id),
  "_type": coalesce(after()._type, before()._type),
  "transition": delta::operation(),
  "articleId": before().appleNews.articleId
}
```

The `coalesce()` forms are required: `after()` is null on delete events, so a bare `_type == "article"` filter is not guaranteed to match deletions. `delta::operation()` emits `create`/`update`/`delete`; the route maps `create`/`update` to a publish. A `delete` with a surviving draft is treated as an unpublish (`autoDeleteOnUnpublish`); only a full delete consults `autoDeleteOnDelete`. `articleId` carries the stored Apple News id from the pre-mutation document so a full delete can still take the article down after the Sanity document is gone.

Manual publishing from the Studio works without the webhook.

### 3. Studio configuration

- **Apple News Settings** (Structure → Apple News → Settings): autosync toggles, skip-topics, include lists for sections and article types (empty = include all; both gate only automatic publishing — manual Studio publishing is not restricted), image handling (remote vs bundled, full bleed, cover dedupe), component alerts, HTML vs Markdown output, automation rules, and the **active theme**.
- **Themes** (Structure → Apple News → Themes): create/edit themes. Each theme document exposes every option from the WordPress plugin (typography, colors incl. dark mode, layout, drop cap, pull quote, blockquote, tables, component order, …) grouped exactly like the plugin's theme editor. The **Preview** tab renders an approximation of the theme; the **Import / Export** tab round-trips the WordPress plugin's theme JSON format, so existing WP themes can be imported unchanged, and ships the plugin's six example themes (Classic, Colorful, Dark, Default, Modern, Pastel).

## Editorial workflow

On any article:

- The **Apple News** field group (Metadata) holds per-article options mirroring the plugin's meta box: sections (manual or automation-driven), `isPreview` / `isHidden` / `isPaid` / `isSponsored` (channel default / true / false), maturity rating, slug, pull quote text + position, cover behavior, custom metadata entries, and an optional theme override.
- The **Apple News** document view shows live publish state (LIVE / PROCESSING / TAKEN_DOWN…), the share URL, and Publish / Update / Delete actions, plus a generated ANF JSON preview.

Publishing is create-or-update aware (revision conflicts are detected and articles deleted upstream are recreated), and a content checksum skips pushes when nothing changed — same semantics as the plugin.

## Architecture

| Piece                                                                                           | Location                                                          |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Theme model (240 options, defaults, validation, WP JSON import/export)                          | `packages/sanity/src/lib/apple-news/`                             |
| Portable Text → ANF exporter (components, theme-driven styles, layout math, metadata, checksum) | `packages/sanity/src/lib/apple-news/exporter/`                    |
| Publisher API client (HHMAC signing, multipart MIME, CRUD)                                      | `apps/web/src/lib/apple-news/`                                    |
| Publish/delete workflows, sections + automation resolution                                      | `apps/web/src/lib/apple-news/`                                    |
| API routes (`publish`, `delete`, `sections`, `article-state`, `preview-json`, `webhook`)        | `apps/web/src/app/api/apple-news/`                                |
| Studio views (article publish panel, theme preview, theme import/export)                        | `packages/sanity/src/components/apple-news/`                      |
| Schemas (`appleNewsSettings`, `appleNewsTheme`, article `appleNews` field)                      | `packages/sanity/src/schema/`, `packages/sanity/src/lib/article/` |

Studio-facing routes authenticate with the Studio user's own Sanity token (validated server-side against the project); the webhook is signature-validated.

## Deliberate deviations from the WordPress plugin

- API credentials live in env vars, not in CMS settings.
- The plugin's Post Type Options screen has no equivalent. Publishable types are a code-level concern here: each type needs its own export query and exporter input path, so a settings toggle could not make a new type publishable. Only `article` is wired up.
- Automation rules match on topic/section references instead of WordPress taxonomy term IDs.
- The Aside and Recipe theme groups are ported for theme-JSON compatibility, but the exporter has no input path for them — this content model has no aside/recipe blocks.
- `componentAlerts` is stored but not yet enforced (the exporter currently has no unsupported-component error channel).
- Bundled (non-remote) images are supported end-to-end, but `useRemoteImages: true` (the plugin default) is recommended since all Sanity CDN assets are publicly addressable.
- Theme validation accepts a small `WP_COMPAT_FONTS` list (`GentiumBasic`, `OpenSans-Bold`, `OpenSans-Regular`) so the existing WordPress theme imports unchanged. These are not iOS fonts — Apple devices fall back to the system font, exactly as they already do for WP-published articles. Swap them for real Apple News fonts when a deliberate typography pass happens; note the Studio theme Preview approximates them by name, so it shows a serif/humanist look the device will not.
