# Event-stream sources.
#
# Only the HTTP source "NRI Events" is managed here. There are no
# profiles-audience sources in the workspace anymore (see unmanaged.tf and
# README.md, "Not managed by Terraform").

# Renamed from "First webhook data source" to "NRI Events"; the resource
# address was renamed too (first_webhook_data_source -> nri_events). The moved
# block moves state in place rather than destroy/recreate the live source.
moved {
  from = rudderstack_source_http.first_webhook_data_source
  to   = rudderstack_source_http.nri_events
}

resource "rudderstack_source_http" "nri_events" {
  name    = "NRI Events App"
  enabled = true
}

# User events from the news web app (nr-clone apps/web): alias events for
# identity continuity (previousId folds into userId) and 'Article Viewed'
# track events, POSTed server-side to this source's /v1/alias and /v1/track
# endpoints with its write key. The app-side producers land in a follow-up
# change; the source exists first so the relay leg can be provisioned and
# verified end-to-end. A dedicated source keeps the web producer's contract,
# write key, and destination fan-out independent of the NRI Events app.
resource "rudderstack_source_http" "web_events" {
  name    = "NR Web App"
  enabled = true
}

# News content changes from the Sanity content lake (project yu68q2re). A
# GROQ-powered webhook in Sanity (UI-managed — see unmanaged.tf) POSTs a thin
# 'Article Changed' track event ({articleId, operation, documentType, slug})
# to this source's /v1/track endpoint on every article publish/update/delete.
# Destinations fetch the full document from Sanity on delivery, so events stay
# small (RudderStack caps payloads at ~32KB) and retries converge to current
# state instead of replaying stale content.
resource "rudderstack_source_http" "sanity_content" {
  name    = "Sanity Content"
  enabled = true
}

# Browser analytics from the news web app, collected by the RudderStack
# JavaScript SDK loaded in the page. Unlike the "NR Web App" HTTP source above
# (server-side POSTs to /v1/alias and /v1/track), this is a JavaScript
# event-stream source: the browser SDK uses its write_key to send page/track
# events directly to the data plane. It connects to the Snowflake CDP
# destination (see connections.tf) so client-side behaviour lands in the
# analytics warehouse alongside the NRI Events tables.
resource "rudderstack_source_javascript" "web_js_sdk" {
  name    = "Web JS SDK"
  enabled = true
}

# Clerk auth events (user/session/org lifecycle). Clerk (via Svix) POSTs each
# webhook with a fixed envelope ({ type, data, object, ... }) that it cannot be
# made to reshape, so this is a Webhook source (not an HTTP event-stream source
# like the three above): RudderStack accepts the raw payload at
#   https://<data plane>/v1/webhook?writeKey=<write_key>
# and wraps it into a track event automatically (adding anonymousId/messageId),
# with the whole Clerk envelope under event.properties. This source connects to
# the dedicated "Clerk Snowflake" destination, whose "Clerk to Warehouse"
# transformation (src/clerk-to-warehouse.ts) reshapes each event —
# user.created/user.updated -> identify (current-state `users` table),
# everything else -> a track named after the Clerk event type. Clerk signs
# requests with Svix headers (svix-id/-timestamp/-signature) that RudderStack
# does not verify; the writeKey in the URL is the only auth on this leg. The
# webhook itself is configured in the Clerk dashboard — Clerk webhooks are not
# manageable by this provider (see unmanaged.tf).
resource "rudderstack_source_webhook" "clerk_webhooks" {
  name    = "Clerk Webhooks"
  enabled = true
}
