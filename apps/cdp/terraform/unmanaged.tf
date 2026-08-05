# Resources NOT managed by Terraform (reference only).
#
# --- Sanity "Article Changed" webhook (lives in sanity.io/manage, not RudderStack) ---
# The "Sanity Content" HTTP source is fed by a GROQ-powered webhook on the news
# Sanity project (yu68q2re). Neither this provider nor rudder-cli can manage
# Sanity webhooks, so it is configured at
# https://www.sanity.io/manage/project/<projectId>/api/webhooks with:
#   - Dataset: production
#   - Trigger on: create, update, delete
#   - Filter: _type == "article"
#   - HTTP method: POST, API version: v2025-02-19, no drafts
#   - URL: <data plane URL>/v1/track  (e.g. https://<dataplane>.dataplane.rudderstack.com/v1/track)
#   - Headers:
#       Authorization: Basic <base64 of "<Sanity Content writeKey>:">
#       Content-Type: application/json
#   - Projection (the thin 'Article Changed' envelope; relays re-fetch the doc):
#       {
#         "type": "track",
#         "event": "Article Changed",
#         "anonymousId": "sanity-content",
#         "properties": {
#           "articleId": _id,
#           "operation": select(before() != null && after() == null => "delete", "upsert"),
#           "documentType": _type,
#           "slug": slug.current,
#           "updatedAt": coalesce(after()._updatedAt, before()._updatedAt)
#         }
#       }
# With drafts excluded, the webhook only sees the PUBLISHED content lake:
# draft edits never fire; publish fires create/update; unpublish deletes the
# published doc and therefore fires "delete" -> the relay deactivates the item
# in Recombee (active=false). The relay also re-fetches with the published
# perspective, so an upsert for a doc that is unpublished by delivery time
# deactivates as well — published-only is enforced at both ends.
#
# updatedAt carries the document's _updatedAt (on delete, from before(): the
# last published revision). The Recombee Relay uses it to decide whether its
# cached copy of the article is current or must be re-fetched from Sanity.
#
# --- Clerk webhook (lives in the Clerk dashboard, not RudderStack) ---
# The "Clerk Webhooks" source (rudderstack_source_webhook.clerk_webhooks in
# sources.tf) is fed by a webhook endpoint configured in Clerk. Clerk webhooks
# are delivered via Svix and cannot be managed by this provider or rudder-cli,
# so the endpoint is configured at https://dashboard.clerk.com/.../webhooks with:
#   - Endpoint URL: <data plane URL>/v1/webhook?writeKey=<clerk_webhooks writeKey>
#       (data plane URL is workspace-specific, e.g.
#        https://<dataplane>.dataplane.rudderstack.com; the writeKey is the
#        write_key of rudderstack_source_webhook.clerk_webhooks after apply)
#   - Subscribed events: all (user.*, session.*, organization.*, email.*, sms.*)
#   - Clerk signs with Svix headers (svix-id/-timestamp/-signature); RudderStack
#     does not verify them, so the writeKey query param is the only auth.
# This is the DEVELOPMENT Clerk instance (ins_30I5G1Nnrrn3QkpVNpSeIhC5QA1, app
# app_30I5G1ruVAqH9HhjOKNmCeHeeSU), so it feeds the dev RudderStack workspace.
# RudderStack wraps each payload as a track event under event.properties; the
# "Clerk to Warehouse" transformation on the dedicated "Clerk Snowflake"
# destination then maps user.created/user.updated -> identify and the rest ->
# track. Data lands in its own schema (var.clerk_snowflake_namespace; dev:
# RAW_EVENTS.CLERK_DATA_STAGING, prod: RAW_EVENTS.CLERK_DATA), isolated from the
# NRI Events tables. RUDDERSTACK_ROLE must be able to create that schema. Keep
# this comment in sync if the webhook changes.

