import { clerkClient } from "@clerk/nextjs/server";

import { dbStore, normalizeEmail } from "@/lib/db/store";
import {
  CustomerioTrackError,
  deleteDevice,
  isCustomerioTrackConfigured,
  mergeCustomers,
  putCustomer,
  putDevice,
} from "@/lib/customerio/track";
import type { OutboxSubject, StateDestination } from "@/lib/follows/types";
import type { DeviceTokenPlatform } from "@/lib/push/device-tokens";

/**
 * Attribute slug for a newsletter id. Sanity has no newsletter document type
 * yet, so the id itself is the stable field; once one lands, enumeration and
 * slugging should move to it. Documented product decision 2026-07-09.
 */
export function newsletterAttributeSlug(newsletterId: string): string {
  return newsletterId
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .join("_");
}

function unixSeconds(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

// Throws on Clerk API failure (the drain retries); returns null only when the
// user genuinely has no primary email — no person to key, nothing to push.
async function resolvePrimaryEmail(userId: string): Promise<string | null> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  return user.primaryEmailAddress?.emailAddress ?? null;
}

// One attribute per newsletter the address has ever touched, each an explicit
// true/false — tombstoned rows are how an unsubscribe reliably lands as false.
async function pushEmailSubject(email: string): Promise<void> {
  const rows = await dbStore.newsletterSubscriptions.listByEmail(email);
  if (rows.length === 0) {
    return;
  }

  const linkedUserId = rows.find((row) => row.userId != null)?.userId;
  const attributes = Object.fromEntries([
    ...rows.map((row): [string, unknown] => [
      `newsletter_${newsletterAttributeSlug(row.newsletterId)}`,
      row.subscribed,
    ]),
    // Unix seconds: Customer.io's date-condition format. Informational — the
    // staleness gate is our watermark, since Cio has no conditional writes.
    ["newsletters_updated_at", unixSeconds(new Date())],
    ...(linkedUserId == null ? [] : [["clerk_user_id", linkedUserId] as const]),
  ]);

  await putCustomer(email, attributes);
}

async function pushUserSubject(userId: string): Promise<void> {
  const email = await resolvePrimaryEmail(userId);
  if (email == null) {
    // No primary email means no Customer.io person, so a tombstoned device
    // has nothing to be removed from — resolve the tombstones here instead of
    // stranding them (this projection is their only consumer, and it has
    // already spent the outbox rows that pointed at them).
    await dbStore.deviceTokens.deleteTombstonesForUser(userId);
    return;
  }
  const normalizedEmail = normalizeEmail(email);
  const previousEmail = await dbStore.customerioProjectedEmails.get(userId);

  const followRows = await dbStore.follows.listByUser(userId);
  const targetIds = (targetType: string): string[] =>
    followRows
      .filter((row) => row.targetType === targetType)
      .map((row) => row.targetId);

  await putCustomer(normalizedEmail, {
    follows_authors: targetIds("author"),
    follows_topics: targetIds("topic"),
    follows_tags: targetIds("tag"),
    follows_sections: targetIds("section"),
    follows_articles: targetIds("article"),
    follows_updated_at: unixSeconds(new Date()),
    clerk_user_id: userId,
  });

  // People are keyed by email, so a primary-email change strands the user's
  // delivery history, segment membership, and devices on the old email's
  // person. merge_customers folds that person into the new one and deletes
  // it. Ordered after putCustomer so the primary is guaranteed to exist,
  // which makes a 404 here unambiguous: the old person is already gone (a
  // prior attempt finished) — the goal state. Anything else rethrows so the
  // drain retries before the new email is recorded below.
  if (previousEmail !== null && previousEmail !== normalizedEmail) {
    try {
      await mergeCustomers(normalizedEmail, previousEmail);
    } catch (error) {
      if (!isAlreadyGone(error)) {
        throw error;
      }
    }
  }

  await projectDevices(userId, normalizedEmail);

  // Recorded only after every leg above succeeded: if the drain's claim later
  // rolls back, the re-projection repeats the (idempotent) merge instead of
  // skipping it.
  await dbStore.customerioProjectedEmails.set(userId, normalizedEmail);
}

// Only a malformed request (400) can never succeed by retrying; 429/401/403/
// 408/5xx/network are all retryable and must rethrow so the drain retries.
function isFatalStatus(error: unknown): boolean {
  return error instanceof CustomerioTrackError && error.status === 400;
}

// 404/410 is the one outcome that means "already gone" — the goal — so a
// tombstone can be pruned or a merge treated as done. A 429 etc. must NOT be
// swallowed (that would drop the removal or the merge and leave state on the
// old person, re-opening a cross-account or cross-address leak).
function isAlreadyGone(error: unknown): boolean {
  return (
    error instanceof CustomerioTrackError &&
    (error.status === 404 || error.status === 410)
  );
}

// Sequential to bound the per-subject Track API burst inside the drain budget.
async function projectDevices(userId: string, email: string): Promise<void> {
  const rows = await dbStore.deviceTokens.listForProjection(userId);
  for (const row of rows) {
    if (row.active) {
      await addDevice(userId, email, row);
    } else {
      await removeDevice(userId, email, row.token);
    }
  }
}

async function addDevice(
  userId: string,
  email: string,
  row: { token: string; platform: DeviceTokenPlatform; lastSeenAt: Date },
): Promise<void> {
  try {
    await putDevice(email, {
      token: row.token,
      platform: row.platform,
      lastUsed: unixSeconds(row.lastSeenAt),
    });
  } catch (error) {
    if (!isFatalStatus(error)) {
      throw error;
    }
    // eslint-disable-next-line no-console -- a malformed token just stays unregistered; log for observability
    console.error("Customer.io add device rejected", { userId, error });
  }
}

async function removeDevice(
  userId: string,
  email: string,
  token: string,
): Promise<void> {
  try {
    await deleteDevice(email, token);
  } catch (error) {
    if (!isAlreadyGone(error)) {
      throw error;
    }
    // Already gone: fall through and prune the tombstone.
  }
  // Commits on its own connection, outside the drain's claim transaction. Safe:
  // if the watermark later rolls back, the next projection just finds the
  // tombstone already gone — the same end state — and does nothing.
  await dbStore.deviceTokens.deleteTombstone(userId, token);
}

export const customerioDestination: StateDestination = {
  name: "customerio",
  async push(subject: OutboxSubject): Promise<void> {
    if (!isCustomerioTrackConfigured()) {
      return;
    }
    await (subject.type === "user"
      ? pushUserSubject(subject.id)
      : pushEmailSubject(subject.id));
  },
};
