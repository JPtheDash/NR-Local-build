# Destinations.
#
# ignore_changes note: the control plane stores empty-string values for the
# Snowflake object-storage (s3) block and consent_management that the provider
# schema cannot re-emit (regex / mutually-exclusive rules). They are ignored so
# `terraform plan` stays clean; none are in active use here.
#
# Registrant data is mirrored as current-state via the NRI Events Mirror webhook below, and
# Snowflake CDP remains for analytics. Removing the resource from config destroys
# the live destination on the next apply.

# ---------------------------------------------------------------------------
# Snowflake CDP  (key-pair auth; the user is a Snowflake TYPE=SERVICE user,
# which cannot log in with a password — do not switch back to password auth)
# ---------------------------------------------------------------------------
# 2026-06-11: migrated to the new Snowflake account (UTVYHGK-IR78706) after the
# old one (MVWXFUX-LNC96388) was suspended, and re-enabled.
resource "rudderstack_destination_snowflake" "snowflake_cdp" {
  name    = "Snowflake CDP"
  enabled = true
  config {
    account               = var.snowflake_cdp_account
    database              = var.snowflake_cdp_database
    warehouse             = var.snowflake_cdp_warehouse
    user                  = var.snowflake_cdp_user
    role                  = var.snowflake_cdp_role
    namespace             = var.snowflake_cdp_namespace
    use_key_pair_auth     = true
    use_rudder_storage    = true
    additional_properties = false
    private_key           = var.snowflake_cdp_private_key

    sync {
      frequency = var.snowflake_cdp_sync_frequency
      start_at  = var.snowflake_cdp_sync_start_at
    }
  }

  lifecycle {
    ignore_changes = [config[0].s3, config[0].consent_management]
  }
}

# ---------------------------------------------------------------------------
# Clerk Snowflake  (key-pair auth; dedicated Clerk auth-events warehouse)
# ---------------------------------------------------------------------------
# A clone of Snowflake CDP that reuses the same account/warehouse/user/role/key
# but lands in its own schema (var.clerk_snowflake_namespace, e.g. CLERK_DATA).
# It exists so the "Clerk to Warehouse" transformation (which maps Clerk
# user.created/user.updated to identify and everything else to track) can attach
# here WITHOUT touching the NRI Events pipeline — a destination has only one
# transformation slot, and snowflake_cdp's is reserved for NRI. The Clerk Webhook
# source connects here (see connections.tf); identify events build a current-state
# `users` table, the rest land in per-event track tables.
resource "rudderstack_destination_snowflake" "clerk_snowflake" {
  name    = "Clerk Snowflake"
  enabled = true
  config {
    account               = var.snowflake_cdp_account
    database              = var.snowflake_cdp_database
    warehouse             = var.snowflake_cdp_warehouse
    user                  = var.snowflake_cdp_user
    role                  = var.snowflake_cdp_role
    namespace             = var.clerk_snowflake_namespace
    use_key_pair_auth     = true
    use_rudder_storage    = true
    additional_properties = false
    private_key           = var.snowflake_cdp_private_key

    sync {
      frequency = var.snowflake_cdp_sync_frequency
      start_at  = var.snowflake_cdp_sync_start_at
    }
  }

  lifecycle {
    ignore_changes = [config[0].s3, config[0].consent_management]
  }
}

# ---------------------------------------------------------------------------
# Web SDK Snowflake  (key-pair auth; dedicated browser-analytics warehouse)
# ---------------------------------------------------------------------------
# A clone of Snowflake CDP that reuses the same account/warehouse/user/role/key
# but lands in its own schema (var.web_sdk_snowflake_namespace; dev: WEB_APP_SDK_STAGING,
# prod: WEB_APP_SDK). The JavaScript SDK source (web_js_sdk in sources.tf) connects
# here (see connections.tf), so client-side page/track events stay isolated from the
# NRI Events tables — same reasoning as the Clerk Snowflake clone above. No
# transformation is attached; events land raw in the warehouse.
resource "rudderstack_destination_snowflake" "web_sdk_snowflake" {
  name    = "Web SDK Snowflake"
  enabled = true
  config {
    account               = var.snowflake_cdp_account
    database              = var.snowflake_cdp_database
    warehouse             = var.snowflake_cdp_warehouse
    user                  = var.snowflake_cdp_user
    role                  = var.snowflake_cdp_role
    namespace             = var.web_sdk_snowflake_namespace
    use_key_pair_auth     = true
    use_rudder_storage    = true
    additional_properties = false
    private_key           = var.snowflake_cdp_private_key

    sync {
      frequency = var.snowflake_cdp_sync_frequency
      start_at  = var.snowflake_cdp_sync_start_at
    }
  }

  lifecycle {
    ignore_changes = [config[0].s3, config[0].consent_management]
  }
}

# ---------------------------------------------------------------------------
# Sanity  (webhook → Sanity mutate API)
# ---------------------------------------------------------------------------
# Receives all NRI Events; the attached "Event Changed to Sanity" transformation
# (see transformations/) drops everything except 'Event Changed' and reshapes it
# into a Sanity mutation body ({ mutations: [{ createOrReplace | delete }] }).
# This destination then POSTs that body to Sanity's mutate API with the write
# token in the Authorization header.
resource "rudderstack_destination_webhook" "sanity" {
  name    = "Sanity"
  enabled = true
  config {
    webhook_url    = "https://${var.sanity_project_id}.api.sanity.io/v${var.sanity_api_version}/data/mutate/${var.sanity_dataset}"
    webhook_method = "POST"
    headers = [
      { from = "Authorization", to = "Bearer ${var.sanity_write_token}" },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# NRI Events Mirror  (webhook → nri-events upsert endpoint)
# ---------------------------------------------------------------------------
# Receives all NRI Events; the attached "Event Mirror Filter" transformation
# (see transformations/) keeps only track events and drops identify/page/etc,
# since the /api/internal/event-mirror endpoint only handles track events and
# 400s ("Missing eventId") on an identify (no event name, no eventId). The
# endpoint then ignores everything except 'Event Changed' / 'Event Registration'
# and upserts the current-state copy into the CDP Postgres mirror.
resource "rudderstack_destination_webhook" "nri_mirror" {
  name    = "NRI Events Mirror"
  enabled = true
  config {
    webhook_url    = var.cdp_mirror_url
    webhook_method = "POST"
    headers = [
      { from = "x-cdp-secret", to = var.cdp_mirror_shared_secret },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# Recombee Relay  (webhook → nr-clone web app → Recombee)
# ---------------------------------------------------------------------------
# Receives Sanity Content events; the attached "Article Changed Filter"
# transformation keeps only 'Article Changed' track events. The relay endpoint
# (/api/cdp/recombee in nr-clone apps/web) authenticates via x-cdp-secret,
# re-fetches the article from Sanity by id (thin event, fetch-on-delivery),
# maps it to Recombee item properties, and upserts via Set Item Values with the
# HMAC-signing Node SDK. Non-2xx responses make RudderStack retry — that retry
# queue is the resiliency this leg exists for.
resource "rudderstack_destination_webhook" "recombee_relay" {
  name    = "Recombee Relay"
  enabled = true
  config {
    webhook_url    = "${trimsuffix(var.web_app_base_url, "/")}/api/cdp/recombee"
    webhook_method = "POST"
    headers = [
      { from = "x-cdp-secret", to = var.cdp_content_relay_secret },
      { from = "x-vercel-protection-bypass", to = var.vercel_auth_bypass },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# Algolia Relay  (webhook → nr-clone web app → Algolia)
# ---------------------------------------------------------------------------
# Second leg off the same Sanity Content source as the Recombee Relay above.
# The attached "Article Changed Filter" transformation keeps only 'Article
# Changed' track events. The relay endpoint (/api/algolia-sync/articles in
# nr-clone apps/web) authenticates via x-cdp-secret (same shared secret as the
# Recombee relays), re-fetches the article from Sanity by id (thin event,
# fetch-on-delivery), maps it to the Algolia search record, and indexes or
# deletes it. Non-2xx responses make RudderStack retry — the same retry-queue
# resiliency the Recombee leg relies on. Per-env URL/secret/bypass values come
# from web_app_base_url / cdp_content_relay_secret / vercel_auth_bypass, so
# staging and production resolve to their own hosts and tokens via SSM.
resource "rudderstack_destination_webhook" "algolia_relay" {
  name    = "Algolia Relay"
  enabled = true
  config {
    webhook_url    = "${trimsuffix(var.web_app_base_url, "/")}/api/algolia-sync/articles"
    webhook_method = "POST"
    headers = [
      { from = "x-cdp-secret", to = var.cdp_content_relay_secret },
      { from = "x-vercel-protection-bypass", to = var.vercel_auth_bypass },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# Recombee User Events Relay  (webhook → nr-clone web app → Recombee)
# ---------------------------------------------------------------------------
# Receives NR Web App events; the attached "Web Events Filter" transformation
# keeps only alias events (identity continuity: previousId folds into userId)
# and 'Article Viewed' track events, dropping anything else that rides the
# same source. The relay endpoint (/api/cdp/recombee/events in
# nr-clone apps/web) authenticates via x-cdp-secret and signs the Recombee
# write at delivery time — Recombee signatures expire after ~30s, which is
# why the relay exists — mapping alias to Merge Users and Article Viewed to
# Add Detail View. Non-2xx responses make RudderStack retry; a retried merge
# whose source user is already gone returns 200 (converged).
resource "rudderstack_destination_webhook" "recombee_user_events_relay" {
  name    = "Recombee User Events Relay"
  enabled = true
  config {
    webhook_url    = "${trimsuffix(var.web_app_base_url, "/")}/api/cdp/recombee/events"
    webhook_method = "POST"
    headers = [
      { from = "x-cdp-secret", to = var.cdp_content_relay_secret },
      { from = "x-vercel-protection-bypass", to = var.vercel_auth_bypass },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# Recombee Clerk User Relay  (webhook → nr-clone web app → Recombee)
# ---------------------------------------------------------------------------
# Receives Clerk auth events; the attached "Clerk to Recombee" transformation
# keeps only user.created / user.updated / user.deleted and reshapes them into
# the thin relay contract ('User Created'/'User Updated' with properties.email,
# 'User Deleted'), dropping everything else. Hits the SAME endpoint as the
# Recombee User Events Relay — a distinct destination is required because a
# destination runs exactly one transformation, and that relay's "Web Events
# Filter" would drop these Clerk events. The relay maps the upserts to Set User
# Values (cascadeCreate) and the delete to Delete User; non-2xx makes
# RudderStack retry, and an already-deleted user still returns 200 (converged).
resource "rudderstack_destination_webhook" "recombee_clerk_user_relay" {
  name    = "Recombee Clerk User Relay"
  enabled = false
  config {
    webhook_url    = "${trimsuffix(var.web_app_base_url, "/")}/api/cdp/recombee/events"
    webhook_method = "POST"
    headers = [
      { from = "x-cdp-secret", to = var.cdp_content_relay_secret },
      { from = "x-vercel-protection-bypass", to = var.vercel_auth_bypass },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# Virtuous Contacts  (webhook → Virtuous Contact batch-import API)
# ---------------------------------------------------------------------------
# Receives all NRI Events; the attached "Event Registration to Virtuous Contact" transformation
# keeps every approved 'Event Registration' (paid and free) and reshapes it into a Contact batch
# body carrying the event association (eventId/eventName/attended). This destination POSTs that
# body to the Contact batch-import endpoint with the static API key. There is no longer a separate
# gift destination — once Virtuous has the contact, nri-events adds the gift/pledge directly from
# the Virtuous contact webhook (POST /api/v2/Gift/Transaction with its own API key).
resource "rudderstack_destination_webhook" "virtuous_contacts" {
  name    = "Virtuous Contact Import"
  enabled = true
  config {
    webhook_url    = "${var.virtuous_api_base_url}/api/Contact/Batch"
    webhook_method = "POST"
    headers = [
      { from = "Authorization", to = "Bearer ${var.virtuous_api_key}" },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}

# ---------------------------------------------------------------------------
# Customer.io Events  (native destination → person activity history)
# ---------------------------------------------------------------------------
# Receives the JS-source stream (browser SDK + the web app's server-side
# sync-outbox drain, which emits into the same source). The attached "Follow
# Events to Customer.io" transformation keeps ONLY 'Follow Changed' and
# 'Newsletter Subscription Changed' track events — history entries can
# trigger campaigns, so the scope starts at exactly these two names. The
# drain's per-subject event watermark guarantees once-only emission; the
# deterministic sync-outbox-{id} messageId collapses the residual crash
# window downstream.
resource "rudderstack_destination_customerio" "customerio_events" {
  name    = "Customer.io Events"
  enabled = true
  config {
    site_id = var.customerio_site_id
    api_key = var.customerio_track_api_key
  }
}

# ---------------------------------------------------------------------------
# Algolia Insights  (webhook → Algolia /1/events)
# ---------------------------------------------------------------------------
# Second leg off the same JS source. The attached "Follow Events to Algolia
# Insights" transformation maps 'Follow Changed' with active: true into an
# Insights conversion body (objectIDs for article follows, facet filters for
# author/topic/section) and drops everything else, so the webhook can POST
# the transformed body to the Insights API verbatim. A separate destination
# from the Algolia Relay (article indexing) because a destination runs
# exactly one transformation and a different endpoint.
resource "rudderstack_destination_webhook" "algolia_insights" {
  name    = "Algolia Insights"
  enabled = true
  config {
    webhook_url    = "https://insights.algolia.io/1/events"
    webhook_method = "POST"
    headers = [
      { from = "X-Algolia-Application-Id", to = var.algolia_app_id },
      { from = "X-Algolia-API-Key", to = var.algolia_insights_api_key },
      { from = "Content-Type", to = "application/json" },
    ]
  }
}
