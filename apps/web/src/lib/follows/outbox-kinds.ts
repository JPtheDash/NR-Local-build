import { createHash } from "node:crypto";

import { z } from "zod";

import { FOLLOW_TARGET_TYPES } from "@/lib/follows/follow-target-types";
import type { OutboxSubject, TrackEvent } from "@/lib/follows/types";
import {
  DEVICE_TOKEN_PLATFORMS,
  MAX_DEVICE_TOKEN_LENGTH,
} from "@/lib/push/device-tokens";

export const followPayloadSchema = z.object({
  targetType: z.enum(FOLLOW_TARGET_TYPES),
  targetId: z.string().min(1),
  active: z.boolean(),
  anonymousId: z.string().min(1).nullable(),
});

export type FollowPayload = z.infer<typeof followPayloadSchema>;

// userId/anonymousId are carried for event enrichment and Algolia token
// stitching; the subscription itself is email-keyed. anonymousId is captured
// at mutation time — the drain has no access to request cookies.
export const newsletterPayloadSchema = z.object({
  newsletterId: z.string().min(1),
  active: z.boolean(),
  userId: z.string().min(1).nullable(),
  anonymousId: z.string().min(1).nullable(),
});

export type NewsletterPayload = z.infer<typeof newsletterPayloadSchema>;

export const deviceTokenPayloadSchema = z.object({
  token: z.string().min(1).max(MAX_DEVICE_TOKEN_LENGTH),
  platform: z.enum(DEVICE_TOKEN_PLATFORMS),
});

export type DeviceTokenPayload = z.infer<typeof deviceTokenPayloadSchema>;

// Written only by the ops reconcile script, to re-project full state for
// drift repair or new-destination backfill.
export const reconcilePayloadSchema = z.object({
  reason: z.string().min(1),
});

export type OutboxRow = {
  id: number;
  subject: string;
  kind: string;
  payload: unknown;
  createdAt: Date;
};

export type OutboxKindConfig = {
  subjectType: OutboxSubject["type"];
  payloadSchema: z.ZodType<unknown>;
  destinations: string[];
  toEvent?: (payload: unknown, row: OutboxRow) => TrackEvent | null;
};

function followChangedEvent(
  payload: unknown,
  row: OutboxRow,
): TrackEvent | null {
  const parsed = followPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return null;
  }
  const { targetType, targetId, active, anonymousId } = parsed.data;
  return {
    event: "Follow Changed",
    userId: row.subject,
    anonymousId: anonymousId ?? undefined,
    properties: { targetType, targetId, active },
    timestamp: row.createdAt,
    // Deterministic, so duplicates from the residual crash window collapse
    // downstream on messageId.
    messageId: `sync-outbox-${row.id}`,
  };
}

function newsletterChangedEvent(
  payload: unknown,
  row: OutboxRow,
): TrackEvent | null {
  const parsed = newsletterPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return null;
  }
  const { newsletterId, active, userId, anonymousId } = parsed.data;
  return {
    event: "Newsletter Subscription Changed",
    // Webhook-originated rows carry neither identity; an email-derived hash
    // keeps the event attributable without inventing a fake Clerk id.
    ...(userId == null
      ? {
          anonymousId:
            anonymousId ??
            `email-${createHash("sha256").update(row.subject).digest("hex")}`,
        }
      : { userId, anonymousId: anonymousId ?? undefined }),
    properties: { newsletterId, active, email: row.subject },
    timestamp: row.createdAt,
    messageId: `sync-outbox-${row.id}`,
  };
}

/**
 * The closed kind registry: every synced per-user data shape maps to the state
 * destinations it dirties and an optional event mapping. This outbox is ONLY
 * for per-user data that projects to destinations — never a general job
 * queue. Treat additions as design reviews.
 */
export const OUTBOX_KINDS: ReadonlyMap<string, OutboxKindConfig> = new Map<
  string,
  OutboxKindConfig
>([
  [
    "follow",
    {
      subjectType: "user",
      payloadSchema: followPayloadSchema,
      destinations: ["recombee", "customerio"],
      toEvent: followChangedEvent,
    },
  ],
  [
    "newsletter",
    {
      subjectType: "email",
      payloadSchema: newsletterPayloadSchema,
      destinations: ["recombee", "customerio"],
      toEvent: newsletterChangedEvent,
    },
  ],
  // customerio only (a device token isn't a recommendation signal); no toEvent
  // (projected as person state, not an activity-history event).
  [
    "device-token",
    {
      subjectType: "user",
      payloadSchema: deviceTokenPayloadSchema,
      destinations: ["customerio"],
    },
  ],
  // Reconcile kinds re-push full state without emitting events: a reconcile
  // is not a user action and must not land in activity histories.
  [
    "follow-reconcile",
    {
      subjectType: "user",
      payloadSchema: reconcilePayloadSchema,
      destinations: ["recombee", "customerio"],
    },
  ],
  [
    "newsletter-reconcile",
    {
      subjectType: "email",
      payloadSchema: reconcilePayloadSchema,
      destinations: ["recombee", "customerio"],
    },
  ],
]);

export function getOutboxKind(kind: string): OutboxKindConfig | undefined {
  return OUTBOX_KINDS.get(kind);
}

/** Validates an outbox payload against its kind's schema; throws on mismatch. */
export function assertOutboxPayload(kind: string, payload: unknown): unknown {
  const config = OUTBOX_KINDS.get(kind);
  if (config == null) {
    throw new Error(`Unknown sync_outbox kind: ${kind}`);
  }
  return config.payloadSchema.parse(payload);
}
