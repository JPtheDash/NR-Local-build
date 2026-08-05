import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import type { PgliteDatabase } from "drizzle-orm/pglite";

import * as schema from "@/lib/db/schema";

/** In-memory Postgres with the application schema, for store-level tests. */
export async function createTestDb(): Promise<PgliteDatabase<typeof schema>> {
  const db = drizzle(new PGlite(), { schema });

  await db.execute(sql`CREATE SCHEMA IF NOT EXISTS users`);
  await db.execute(sql`
    CREATE TABLE users.article_gifts (
      id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      clerk_user_id   text NOT NULL,
      recipient_email text NOT NULL,
      article_id      text NOT NULL,
      article_slug    text NOT NULL,
      meter_month     text NOT NULL,
      expires_at      timestamptz NOT NULL,
      created_at      timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE INDEX article_gifts_user_month_idx
      ON users.article_gifts (clerk_user_id, meter_month)
  `);
  await db.execute(sql`
    CREATE TABLE users.pdf_bundles (
      bundle_id     uuid PRIMARY KEY,
      clerk_user_id text NOT NULL,
      article_ids   text[] NOT NULL CHECK (cardinality(article_ids) > 0),
      recomm_id     text,
      status        text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'fulfilled')),
      invoice_id    text,
      created_at    timestamptz NOT NULL DEFAULT now(),
      purchased_at  timestamptz,
      pdf           bytea
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX pdf_bundles_invoice_id_key
      ON users.pdf_bundles (invoice_id)
      WHERE invoice_id IS NOT NULL
  `);

  await db.execute(sql`
    CREATE TYPE users.follow_target AS ENUM
      ('author', 'topic', 'tag', 'section', 'article')
  `);
  await db.execute(sql`
    CREATE TABLE users.follows (
      id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id      text NOT NULL,
      target_type  users.follow_target NOT NULL,
      target_id    text NOT NULL,
      created_at   timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX follows_user_target_uq
      ON users.follows (user_id, target_type, target_id)
  `);
  await db.execute(sql`
    CREATE INDEX follows_target_idx ON users.follows (target_type, target_id)
  `);
  await db.execute(sql`
    CREATE TABLE users.newsletter_subscriptions (
      id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email         text NOT NULL,
      newsletter_id text NOT NULL,
      subscribed    boolean NOT NULL,
      user_id       text,
      anonymous_id  text,
      created_at    timestamptz NOT NULL DEFAULT now(),
      updated_at    timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX newsletter_subs_email_newsletter_uq
      ON users.newsletter_subscriptions (email, newsletter_id)
  `);
  await db.execute(sql`
    CREATE INDEX newsletter_subs_user_idx
      ON users.newsletter_subscriptions (user_id) WHERE user_id IS NOT NULL
  `);
  await db.execute(sql`
    CREATE TABLE users.sync_outbox (
      id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      subject     text NOT NULL,
      kind        text NOT NULL,
      payload     jsonb NOT NULL,
      created_at  timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE users.destination_sync_state (
      id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      subject         text NOT NULL,
      destination     text NOT NULL,
      last_outbox_id  bigint NOT NULL,
      synced_at       timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX dest_sync_subject_dest_uq
      ON users.destination_sync_state (subject, destination)
  `);
  await db.execute(sql`
    CREATE TABLE users.message_inbox (
      id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      source           text NOT NULL,
      message_id       text NOT NULL,
      group_key        text NOT NULL,
      payload          jsonb NOT NULL,
      status           text NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending', 'done', 'dead')),
      attempts         integer NOT NULL DEFAULT 0,
      next_attempt_at  timestamptz NOT NULL DEFAULT now(),
      last_error       text,
      received_at      timestamptz NOT NULL DEFAULT now(),
      processed_at     timestamptz
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX message_inbox_source_message_id_uq
      ON users.message_inbox (source, message_id)
  `);
  await db.execute(sql`
    CREATE INDEX message_inbox_pending_idx
      ON users.message_inbox (next_attempt_at) WHERE status = 'pending'
  `);
  await db.execute(sql`
    CREATE TABLE users.device_tokens (
      id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      token        text NOT NULL,
      platform     text NOT NULL CHECK (platform IN ('ios', 'android')),
      user_id      text NOT NULL,
      active       boolean NOT NULL DEFAULT true,
      created_at   timestamptz NOT NULL DEFAULT now(),
      last_seen_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX device_tokens_user_token_uq
      ON users.device_tokens (user_id, token)
  `);
  await db.execute(sql`
    CREATE INDEX device_tokens_user_idx ON users.device_tokens (user_id)
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX device_tokens_active_token_uq
      ON users.device_tokens (token) WHERE active
  `);
  await db.execute(sql`
    CREATE INDEX device_tokens_active_last_seen_idx
      ON users.device_tokens (last_seen_at) WHERE active
  `);
  await db.execute(sql`
    CREATE TABLE users.customerio_projected_emails (
      user_id    text PRIMARY KEY,
      email      text NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  return db;
}
