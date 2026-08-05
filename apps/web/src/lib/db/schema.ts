import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgSchema,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({
  dataType() {
    return "bytea";
  },
  fromDriver(value: unknown): Buffer {
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
    return Buffer.isBuffer(value) ? value : Buffer.from(value as Uint8Array);
  },
});

export const usersSchema = pgSchema("users");

export const followTarget = usersSchema.enum("follow_target", [
  "author",
  "topic",
  "tag",
  "section",
  "article",
]);

// Follows belong to the account (Clerk userId) and are hard-deleted on
// unfollow; destinations are rebuilt from the full remaining set.
export const follows = usersSchema.table(
  "follows",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    userId: text("user_id").notNull(),
    targetType: followTarget("target_type").notNull(),
    targetId: text("target_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("follows_user_target_uq").on(
      table.userId,
      table.targetType,
      table.targetId,
    ),
    // Reverse index: enables follower counts / notify-followers later.
    index("follows_target_idx").on(table.targetType, table.targetId),
  ],
);

// One row per gifted article send (NR Plus subscriber → recipient email).
export const articleGifts = usersSchema.table(
  "article_gifts",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    clerkUserId: text("clerk_user_id").notNull(),
    recipientEmail: text("recipient_email").notNull(),
    articleId: text("article_id").notNull(),
    articleSlug: text("article_slug").notNull(),
    // America/New_York calendar month as YYYYMM; used for the monthly send quota.
    meterMonth: text("meter_month").notNull(),
    expiresAt: timestamp("expires_at", {
      withTimezone: true,
      mode: "date",
    }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("article_gifts_user_month_idx").on(
      table.clerkUserId,
      table.meterMonth,
    ),
  ],
);

// Newsletter subscriptions belong to the email address, not the account, and
// are tombstoned (subscribed = false) rather than deleted: Customer.io needs
// an explicit per-newsletter false, which a missing row cannot express.
export const newsletterSubscriptions = usersSchema.table(
  "newsletter_subscriptions",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    email: text("email").notNull(),
    newsletterId: text("newsletter_id").notNull(),
    subscribed: boolean("subscribed").notNull(),
    userId: text("user_id"),
    anonymousId: text("anonymous_id"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("newsletter_subs_email_newsletter_uq").on(
      table.email,
      table.newsletterId,
    ),
    index("newsletter_subs_user_idx")
      .on(table.userId)
      .where(sql`user_id IS NOT NULL`),
  ],
);

// Pending fan-out backlog, delete-on-success: rows only exist while a
// destination push is owed, so no index beyond the PK and no pruning job.
// kind/subject are text on purpose — new kinds must not need a migration.
export const syncOutbox = usersSchema.table("sync_outbox", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
  subject: text("subject").notNull(),
  kind: text("kind").notNull(),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});

// Per-(subject, destination) watermark gating every push; Customer.io has no
// conditional writes, so staleness checks live on our side.
export const destinationSyncState = usersSchema.table(
  "destination_sync_state",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    subject: text("subject").notNull(),
    destination: text("destination").notNull(),
    lastOutboxId: bigint("last_outbox_id", { mode: "number" }).notNull(),
    syncedAt: timestamp("synced_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("dest_sync_subject_dest_uq").on(
      table.subject,
      table.destination,
    ),
  ],
);

// One row per pdf article bundle, from checkout-session creation
// (status = 'pending') through purchase (status = 'fulfilled').
export const pdfBundles = usersSchema.table(
  "pdf_bundles",
  {
    bundleId: uuid("bundle_id").primaryKey(),
    clerkUserId: text("clerk_user_id").notNull(),
    articleIds: text("article_ids").array().notNull(),
    recommId: text("recomm_id"),
    status: text("status", { enum: ["pending", "fulfilled"] })
      .notNull()
      .default("pending"),
    // Set when fulfilled. The partial unique index is the cross-path dedupe
    // between the synchronous checkout fulfillment and the webhook backstop.
    invoiceId: text("invoice_id"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    purchasedAt: timestamp("purchased_at", {
      withTimezone: true,
      mode: "date",
    }),
    // The generated PDF, stored on the fulfilled row so a download only pays
    // the render cost once.
    pdf: bytea("pdf"),
  },
  (table) => [
    uniqueIndex("pdf_bundles_invoice_id_key")
      .on(table.invoiceId)
      .where(sql`invoice_id IS NOT NULL`),
    // Webhook backstop lookup: newest pending bundle for a user.
    index("pdf_bundles_pending_by_user_idx")
      .on(table.clerkUserId, table.createdAt.desc())
      .where(sql`status = 'pending'`),
  ],
);

// Receive-side mirror of sync_outbox: every accepted inbound message lands
// here and is processed by the drain. source/status are text on purpose —
// new sources and states must not need a migration.
export const messageInbox = usersSchema.table(
  "message_inbox",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    source: text("source").notNull(),
    // Provider's event id; sources without one use a sha256 of the raw body.
    messageId: text("message_id").notNull(),
    // Source-chosen serialization key; rows sharing it process in order.
    groupKey: text("group_key").notNull(),
    payload: jsonb("payload").notNull(),
    status: text("status", { enum: ["pending", "done", "dead"] })
      .notNull()
      .default("pending"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", {
      withTimezone: true,
      mode: "date",
    })
      .notNull()
      .defaultNow(),
    lastError: text("last_error"),
    receivedAt: timestamp("received_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    processedAt: timestamp("processed_at", {
      withTimezone: true,
      mode: "date",
    }),
  },
  (table) => [
    uniqueIndex("message_inbox_source_message_id_uq").on(
      table.source,
      table.messageId,
    ),
    // Partial index keeps the hot claim query tiny once done rows accumulate.
    index("message_inbox_pending_idx")
      .on(table.nextAttemptAt)
      .where(sql`status = 'pending'`),
  ],
);

// Push notification device tokens from the national-review-mobile shell (APNs
// on iOS, FCM on Android). One row per (user, token): active=false tombstones a
// token reassigned to another account, so the projector removes it from the old
// person's Customer.io device set (see newsletter_subscriptions for the same
// tombstone-to-project-a-removal pattern).
export const deviceTokens = usersSchema.table(
  "device_tokens",
  {
    id: bigint("id", { mode: "number" })
      .generatedAlwaysAsIdentity()
      .primaryKey(),
    token: text("token").notNull(),
    platform: text("platform", { enum: ["ios", "android"] }).notNull(),
    userId: text("user_id").notNull(),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("device_tokens_user_token_uq").on(table.userId, table.token),
    index("device_tokens_user_idx").on(table.userId),
    // At most one account may hold a given token active at a time.
    uniqueIndex("device_tokens_active_token_uq")
      .on(table.token)
      .where(sql`active`),
    // Serves the prune query (active rows ordered by last_seen_at).
    index("device_tokens_active_last_seen_idx")
      .on(table.lastSeenAt)
      .where(sql`active`),
  ],
);

// The (normalized) email each user-subject was last projected under in
// Customer.io. People there are keyed by email, so a primary-email change
// silently retargets the projection; the projector compares against this row
// to remove devices from the old person before writing the new one. Written
// only by the customerio destination, after a fully successful projection.
export const customerioProjectedEmails = usersSchema.table(
  "customerio_projected_emails",
  {
    userId: text("user_id").primaryKey(),
    email: text("email").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
);
