# Sensitive credentials, injected via envs/<env>.tfvars (gitignored) or TF_VAR_*.
#
# The provider requires these fields to be set, so they have no defaults — you
# must supply them. CI reassembles envs/<env>.tfvars from SSM Parameter Store
# (/cdp-config/<env>/tfvars/*); keep real tfvars out of version control.

variable "snowflake_cdp_private_key" {
  type        = string
  sensitive   = true
  description = "Unencrypted PKCS#8 RSA private key (PEM, including BEGIN/END lines) for RUDDERSTACK_USER. The matching public key is set on the user in Snowflake (ALTER USER ... SET RSA_PUBLIC_KEY)."
}

# ---------------------------------------------------------------------------
# CDP fan-out (NRI Events) — Sanity webhook + Postgres mirror webhook.
# ---------------------------------------------------------------------------

# Sanity: the webhook destination POSTs to Sanity's mutate API; the attached
# transformation shapes 'Event Changed' events into the mutation body.
variable "sanity_project_id" {
  type = string
}

variable "sanity_dataset" {
  type    = string
  default = "production"
}

variable "sanity_api_version" {
  type    = string
  default = "2024-01-01"
}

variable "sanity_write_token" {
  type      = string
  sensitive = true
}

# Postgres mirror: the nri-events upsert endpoint URL (e.g.
# https://events.nrinstitute.org/api/internal/event-mirror) and the shared
# secret it authenticates with (sent as the x-cdp-secret header).
variable "cdp_mirror_url" {
  type = string
}

variable "cdp_mirror_shared_secret" {
  type      = string
  sensitive = true
}

# ---------------------------------------------------------------------------
# News web app relays (nr-clone apps/web). Webhook destinations POST events to
# relay endpoints in the web app, which write to Recombee with the HMAC-signed
# Node SDK (RudderStack webhook destinations cannot sign requests, and
# Recombee signatures expire after ~30s — too short for the retry queue).
# Only the base URL is configured here; the route paths are owned by the
# nr-clone repo and appended in destinations.tf, so a route move is a code
# change, not an ops change. The shared secret is sent as the x-cdp-secret
# header and is intended to be reused by future content relays (e.g. an
# Algolia index relay).
# ---------------------------------------------------------------------------
variable "web_app_base_url" {
  type        = string
  description = "Base URL of the news web app hosting the CDP relay endpoints (e.g. https://<web host>, no trailing slash or path)."
}

variable "cdp_content_relay_secret" {
  type        = string
  sensitive   = true
  description = "Shared secret for content relay endpoints; must match the web app's CDP_CONTENT_RELAY_SECRET."
}

# Vercel Deployment Protection bypass token for the web app host. Sent as the
# x-vercel-protection-bypass header so RudderStack's relay POSTs reach the
# protected deployment instead of hitting Vercel's auth wall. Per-env value
# lives in its own SSM parameter (/cdp-config/<env>/vercel-auth-bypass) and
# reaches Terraform as TF_VAR_vercel_auth_bypass, like web_app_base_url.
variable "vercel_auth_bypass" {
  type        = string
  sensitive   = true
  description = "Vercel Deployment Protection bypass token (x-vercel-protection-bypass) for the web app hosting the CDP relay endpoints."
}

# ---------------------------------------------------------------------------
# Virtuous CRM (registration import). The "Virtuous" webhook destination POSTs the
# transformed Gift Transaction body to {base_url}/api/v2/Gift/Transaction with a static
# API-key bearer (15-year key; no OAuth/token-refresh in this path).
# ---------------------------------------------------------------------------
variable "virtuous_api_key" {
  type      = string
  sensitive = true
}

variable "virtuous_api_base_url" {
  type    = string
  default = "https://api.virtuoussoftware.com"
}

# ---------------------------------------------------------------------------
# Warehouse destinations (per-environment connection details).
# Moved out of destinations.tf so dev/prod can point at different warehouses.
# ---------------------------------------------------------------------------

# Snowflake CDP
variable "snowflake_cdp_account" {
  type = string
}

variable "snowflake_cdp_database" {
  type = string
}

variable "snowflake_cdp_warehouse" {
  type    = string
  default = "RUDDER_WAREHOUSE"
}

variable "snowflake_cdp_user" {
  type = string
}

variable "snowflake_cdp_role" {
  type = string
}

variable "snowflake_cdp_namespace" {
  type    = string
  default = "RUDDER_DATA"
}

variable "snowflake_cdp_sync_frequency" {
  type    = string
  default = "1440"
}

variable "snowflake_cdp_sync_start_at" {
  type    = string
  default = "15:45"
}

# Clerk Snowflake: a second Snowflake destination that reuses every snowflake_cdp_*
# connection detail (same account/warehouse/user/role/key) but writes to its own
# schema, so Clerk auth data is isolated from the NRI Events tables and can carry
# its own reshaping transformation (see src/clerk-to-warehouse.ts). Only the
# namespace differs; RUDDERSTACK_ROLE must be able to create this schema. Dev and
# prod share one Snowflake account+database, so each env must supply its own schema
# (prod: CLERK_DATA, dev: CLERK_DATA_STAGING) via SSM. No default — a missing value
# must fail loudly rather than silently target the prod schema.
variable "clerk_snowflake_namespace" {
  type = string
}

# Web SDK Snowflake: a third Snowflake destination that reuses every snowflake_cdp_*
# connection detail (same account/warehouse/user/role/key) but writes to its own
# schema, so browser analytics from the JavaScript SDK source are isolated from the
# NRI Events tables. Only the namespace differs; RUDDERSTACK_ROLE must be able to
# create this schema. Dev and prod share one Snowflake account+database, so each env
# must supply its own schema (prod: WEB_APP_SDK, dev: WEB_APP_SDK_STAGING) via SSM. No
# default — a missing value must fail loudly rather than silently target the prod schema.
variable "web_sdk_snowflake_namespace" {
  type = string
}

# ---------------------------------------------------------------------------
# Customer.io (follows & newsletter subscription events → activity history).
# Track API credentials for the native Customer.io destination; the same
# site/key pair the web app's sync-outbox drain uses for person attributes.
# ---------------------------------------------------------------------------
variable "customerio_site_id" {
  type      = string
  sensitive = true
}

variable "customerio_track_api_key" {
  type      = string
  sensitive = true
}

# ---------------------------------------------------------------------------
# Algolia Insights (follow conversions → personalization). The webhook
# destination POSTs transformed Insights bodies to the Insights API with
# these credentials; the search API key suffices for /1/events.
# ---------------------------------------------------------------------------
variable "algolia_app_id" {
  type = string
}

variable "algolia_insights_api_key" {
  type      = string
  sensitive = true
}
