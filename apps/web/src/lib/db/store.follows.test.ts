import { sql } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import {
  destinationSyncState,
  follows,
  newsletterSubscriptions,
  syncOutbox,
} from "@/lib/db/schema";
import { dbStore, normalizeEmail } from "@/lib/db/store";

const outboxRows = () => getDb().select().from(syncOutbox);

describe("dbStore.follows", () => {
  beforeEach(async () => {
    await getDb().delete(follows);
    await getDb().delete(syncOutbox);
  });

  it("inserts a follow row and an outbox row atomically", async () => {
    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "author",
      targetId: "author-1",
      active: true,
      anonymousId: "anon-1",
    });

    expect(await dbStore.follows.listByUser("user_1")).toEqual([
      { targetType: "author", targetId: "author-1" },
    ]);
    const outbox = await outboxRows();
    expect(outbox).toHaveLength(1);
    expect(outbox[0]).toMatchObject({
      subject: "user_1",
      kind: "follow",
      payload: {
        targetType: "author",
        targetId: "author-1",
        active: true,
        anonymousId: "anon-1",
      },
    });
  });

  it("makes a re-follow an idempotent upsert but still enqueues fan-out", async () => {
    const input = {
      userId: "user_1",
      targetType: "topic",
      targetId: "topic-1",
      active: true,
      anonymousId: null,
    } as const;

    await dbStore.follows.setFollow(input);
    await dbStore.follows.setFollow(input);

    expect(await dbStore.follows.listByUser("user_1")).toHaveLength(1);
    expect(await outboxRows()).toHaveLength(2);
  });

  it("hard-deletes on unfollow", async () => {
    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "tag",
      targetId: "tag-1",
      active: true,
      anonymousId: null,
    });
    await dbStore.follows.setFollow({
      userId: "user_1",
      targetType: "tag",
      targetId: "tag-1",
      active: false,
      anonymousId: null,
    });

    expect(await dbStore.follows.listByUser("user_1")).toEqual([]);
  });

  it("rejects a payload that fails the kind's zod schema and writes nothing", async () => {
    await expect(
      dbStore.follows.setFollow({
        userId: "user_1",
        targetType: "author",
        targetId: "",
        active: true,
        anonymousId: null,
      }),
    ).rejects.toThrow();

    expect(await dbStore.follows.listByUser("user_1")).toEqual([]);
    expect(await outboxRows()).toEqual([]);
  });
});

describe("dbStore.newsletterSubscriptions", () => {
  beforeEach(async () => {
    await getDb().delete(newsletterSubscriptions);
    await getDb().delete(syncOutbox);
  });

  it("normalizes email casing into the row key", () => {
    expect(normalizeEmail("  Reader@Example.COM ")).toBe("reader@example.com");
  });

  it("upserts a subscription and enqueues an email-subject outbox row", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "Reader@Example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: "anon-1",
    });

    expect(
      await dbStore.newsletterSubscriptions.listByEmail("reader@example.com"),
    ).toEqual([
      {
        newsletterId: "nl-1",
        subscribed: true,
        userId: "user_1",
        anonymousId: "anon-1",
      },
    ]);
    const outbox = await outboxRows();
    expect(outbox[0]).toMatchObject({
      subject: "reader@example.com",
      kind: "newsletter",
      payload: {
        newsletterId: "nl-1",
        active: true,
        userId: "user_1",
        anonymousId: "anon-1",
      },
    });
  });

  it("keeps created_at immutable and bumps updated_at on conflict-update", async () => {
    const seeded = new Date("2026-01-01T00:00:00.000Z");
    await getDb().insert(newsletterSubscriptions).values({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      createdAt: seeded,
      updatedAt: seeded,
    });

    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: false,
      userId: null,
      anonymousId: null,
    });

    const rows = await getDb().select().from(newsletterSubscriptions);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.subscribed).toBe(false);
    expect(rows[0]?.createdAt).toEqual(seeded);
    expect(rows[0]?.updatedAt.getTime()).toBeGreaterThan(seeded.getTime());
  });

  it("tombstones instead of deleting on unsubscribe", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: null,
      anonymousId: null,
    });
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: false,
      userId: null,
      anonymousId: null,
    });

    expect(
      await dbStore.newsletterSubscriptions.listByEmail("reader@example.com"),
    ).toEqual([
      {
        newsletterId: "nl-1",
        subscribed: false,
        userId: null,
        anonymousId: null,
      },
    ]);
  });

  it("never lets a later anonymous action erase a known identity", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: "anon-1",
    });
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: null,
      anonymousId: null,
    });

    expect(
      await dbStore.newsletterSubscriptions.listByEmail("reader@example.com"),
    ).toEqual([
      {
        newsletterId: "nl-1",
        subscribed: true,
        userId: "user_1",
        anonymousId: "anon-1",
      },
    ]);
  });

  it("flips the row and enqueues fan-out on a webhook unsubscribe", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });
    await getDb().delete(syncOutbox);

    const changed =
      await dbStore.newsletterSubscriptions.unsubscribeFromWebhook({
        email: "Reader@example.com",
        newsletterId: "nl-1",
      });

    expect(changed).toBe(true);
    expect(
      await dbStore.newsletterSubscriptions.listByEmail("reader@example.com"),
    ).toEqual([
      {
        newsletterId: "nl-1",
        subscribed: false,
        userId: "user_1",
        anonymousId: null,
      },
    ]);
    const outbox = await outboxRows();
    expect(outbox).toHaveLength(1);
    expect(outbox[0]).toMatchObject({
      subject: "reader@example.com",
      kind: "newsletter",
      payload: { newsletterId: "nl-1", active: false, userId: "user_1" },
    });
  });

  it("reports no-op webhook unsubscribes for unknown rows", async () => {
    expect(
      await dbStore.newsletterSubscriptions.unsubscribeFromWebhook({
        email: "nobody@example.com",
        newsletterId: "nl-1",
      }),
    ).toBe(false);
    expect(await outboxRows()).toEqual([]);
  });
});

describe("dbStore.syncOutbox", () => {
  beforeEach(async () => {
    await getDb().delete(syncOutbox);
  });

  it("claims rows in id order with a limit", async () => {
    await dbStore.syncOutbox.enqueue("user_1", "follow-reconcile", {
      reason: "test",
    });
    await dbStore.syncOutbox.enqueue("user_2", "follow-reconcile", {
      reason: "test",
    });
    await dbStore.syncOutbox.enqueue("user_3", "follow-reconcile", {
      reason: "test",
    });

    await getDb().transaction(async (tx) => {
      const claimed = await dbStore.syncOutbox.claim(tx, 2);
      expect(claimed.map((row) => row.subject)).toEqual(["user_1", "user_2"]);
      expect(claimed[0].id).toBeLessThan(claimed[1].id);
    });
  });

  it("rejects reconcile enqueues that fail the kind's schema", async () => {
    await expect(
      dbStore.syncOutbox.enqueue("user_1", "follow-reconcile", {}),
    ).rejects.toThrow();
    await expect(
      dbStore.syncOutbox.enqueue("user_1", "not-a-kind", { reason: "x" }),
    ).rejects.toThrow("Unknown sync_outbox kind");
  });

  it("deletes claimed rows on success", async () => {
    await dbStore.syncOutbox.enqueue("user_1", "follow-reconcile", {
      reason: "test",
    });
    await getDb().transaction(async (tx) => {
      const claimed = await dbStore.syncOutbox.claim(tx, 10);
      await dbStore.syncOutbox.deleteRows(
        tx,
        claimed.map((row) => row.id),
      );
    });
    expect(await outboxRows()).toEqual([]);
  });

  it("takes the per-subject advisory lock inside the claim transaction", async () => {
    // pglite is single-session, so contention cannot be simulated here; this
    // asserts the lock call succeeds and is transaction-scoped.
    await getDb().transaction(async (tx) => {
      expect(await dbStore.syncOutbox.tryAdvisoryXactLock(tx, "user_1")).toBe(
        true,
      );
    });
    await getDb().transaction(async (tx) => {
      expect(await dbStore.syncOutbox.tryAdvisoryXactLock(tx, "user_1")).toBe(
        true,
      );
    });
  });
});

describe("dbStore.destinationSyncState", () => {
  beforeEach(async () => {
    await getDb().delete(destinationSyncState);
  });

  it("upserts watermarks and only moves them forward", async () => {
    await getDb().transaction(async (tx) => {
      await dbStore.destinationSyncState.upsert(tx, "user_1", "recombee", 5);
      await dbStore.destinationSyncState.upsert(tx, "user_1", "recombee", 9);
      await dbStore.destinationSyncState.upsert(tx, "user_1", "recombee", 3);
      await dbStore.destinationSyncState.upsert(tx, "user_1", "customerio", 4);

      const watermarks =
        await dbStore.destinationSyncState.watermarksForSubject(tx, "user_1");
      expect(watermarks.get("recombee")).toBe(9);
      expect(watermarks.get("customerio")).toBe(4);
      expect(
        await dbStore.destinationSyncState.watermarksForSubject(tx, "user_2"),
      ).toEqual(new Map());
    });
  });

  it("scopes watermarks by subject", async () => {
    await getDb().transaction(async (tx) => {
      await dbStore.destinationSyncState.upsert(tx, "user_1", "recombee", 5);
      await dbStore.destinationSyncState.upsert(
        tx,
        "reader@example.com",
        "recombee",
        7,
      );
      const watermarks =
        await dbStore.destinationSyncState.watermarksForSubject(
          tx,
          "reader@example.com",
        );
      expect(watermarks).toEqual(new Map([["recombee", 7]]));
    });
  });
});

describe("sync_outbox payload shape", () => {
  it("stores validated jsonb payloads round-trippable through drizzle", async () => {
    await getDb().delete(syncOutbox);
    await getDb().execute(sql`
      INSERT INTO users.sync_outbox (subject, kind, payload)
      VALUES ('user_1', 'follow',
        '{"targetType":"author","targetId":"a","active":true,"anonymousId":null}')
    `);
    const rows = await outboxRows();
    expect(rows[0]?.payload).toEqual({
      targetType: "author",
      targetId: "a",
      active: true,
      anonymousId: null,
    });
  });
});
