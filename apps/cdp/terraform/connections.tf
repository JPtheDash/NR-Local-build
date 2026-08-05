# Event-stream connections (source -> destination).

locals {
  event_stream_connections = {
    # Current-state legs (see destinations.tf): Sanity gets event content via a
    # transform; the mirror gets the current-state Postgres copy via the app endpoint.
    nri_to_sanity = {
      source_id      = rudderstack_source_http.nri_events.id
      destination_id = rudderstack_destination_webhook.sanity.id
    }
    nri_to_mirror = {
      source_id      = rudderstack_source_http.nri_events.id
      destination_id = rudderstack_destination_webhook.nri_mirror.id
    }

    # Analytics warehouse (Snowflake): registrant identify + 'Event Registration'
    # tracks land here for unified profiles + filter-by-registration. NOTE: 'Event
    # Changed' events also append here (an unused event_changed table) since there
    # is no warehouse-side filter transform yet — add one if that table is unwanted.
    nri_to_snowflake = {
      source_id      = rudderstack_source_http.nri_events.id
      destination_id = rudderstack_destination_snowflake.snowflake_cdp.id
    }

    # Browser analytics: page/track events from the JavaScript SDK on the web
    # app land in the dedicated Web SDK Snowflake warehouse (its own schema,
    # var.web_sdk_snowflake_namespace), isolated from the NRI Events tables.
    js_to_web_sdk_snowflake = {
      source_id      = rudderstack_source_javascript.web_js_sdk.id
      destination_id = rudderstack_destination_snowflake.web_sdk_snowflake.id
    }

    # Virtuous CRM contacts: every approved 'Event Registration' (paid and free) is reshaped into a
    # Contact batch import (with event association, no gift) and POSTed to Virtuous. Gifts/pledges are
    # added directly by nri-events from the Virtuous contact webhook, so there is no gift connection.
    nri_to_virtuous_contacts = {
      source_id      = rudderstack_source_http.nri_events.id
      destination_id = rudderstack_destination_webhook.virtuous_contacts.id
    }

    # User events fan-out: alias events (anon → email on login, old → new
    # email on change) and 'Article Viewed' tracks from the web app are
    # relayed to the web app's Recombee events endpoint, which signs the
    # Merge Users / Add Detail View call at delivery time.
    web_to_recombee_user_events = {
      source_id      = rudderstack_source_http.web_events.id
      destination_id = rudderstack_destination_webhook.recombee_user_events_relay.id
    }

    # Clerk auth events -> dedicated Clerk warehouse. The "Clerk to Warehouse"
    # transformation attached to clerk_snowflake reshapes each event: user.created
    # /user.updated become identify (building a current-state `users` table keyed
    # by Clerk user id), everything else becomes a track named after the Clerk
    # event type. Lands in its own schema, isolated from the NRI Events tables.
    clerk_to_snowflake = {
      source_id      = rudderstack_source_webhook.clerk_webhooks.id
      destination_id = rudderstack_destination_snowflake.clerk_snowflake.id
    }

    # Clerk auth events -> Recombee. The "Clerk to Recombee" transformation
    # attached to recombee_clerk_user_relay keeps only user.created/updated/
    # deleted and reshapes them; the relay signs the Set User Values / Delete
    # User call at delivery time. Separate destination from the web-events relay
    # because a destination runs exactly one transformation.
    clerk_to_recombee = {
      source_id      = rudderstack_source_webhook.clerk_webhooks.id
      destination_id = rudderstack_destination_webhook.recombee_clerk_user_relay.id
    }

    # News content fan-out: 'Article Changed' events from the Sanity webhook are
    # relayed to the web app's Recombee endpoint (thin event; the relay fetches
    # the full article from Sanity and writes it to Recombee).
    sanity_to_recombee = {
      source_id      = rudderstack_source_http.sanity_content.id
      destination_id = rudderstack_destination_webhook.recombee_relay.id
    }

    # Search index fan-out: the same 'Article Changed' events also relay to the
    # web app's Algolia endpoint (thin event; the relay fetches the full article
    # from Sanity and indexes/deletes it in Algolia).
    sanity_to_algolia = {
      source_id      = rudderstack_source_http.sanity_content.id
      destination_id = rudderstack_destination_webhook.algolia_relay.id
    }

    # Follows fan-out: 'Follow Changed' / 'Newsletter Subscription Changed'
    # events emitted server-side by the web app's sync-outbox drain (into the
    # same JS source the browser SDK uses) land in Customer.io activity
    # history. The "Follow Events to Customer.io" transformation scopes the
    # stream to exactly those two event names.
    js_to_customerio_events = {
      source_id      = rudderstack_source_javascript.web_js_sdk.id
      destination_id = rudderstack_destination_customerio.customerio_events.id
    }

    # Personalization fan-out: the same follow events map to Algolia Insights
    # conversion events via the "Follow Events to Algolia Insights"
    # transformation, which builds the /1/events body the webhook POSTs.
    js_to_algolia_insights = {
      source_id      = rudderstack_source_javascript.web_js_sdk.id
      destination_id = rudderstack_destination_webhook.algolia_insights.id
    }
  }
}

resource "rudderstack_connection" "event_stream" {
  for_each = local.event_stream_connections

  source_id      = each.value.source_id
  destination_id = each.value.destination_id
  enabled        = true
}
