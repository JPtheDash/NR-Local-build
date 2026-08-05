import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { deviceTokens, syncOutbox } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";

const outboxRows = () => getDb().select().from(syncOutbox);
const tokenRows = () => getDb().select().from(deviceTokens);

describe("dbStore.deviceTokens", () => {
  beforeEach(async () => {
    await getDb().delete(deviceTokens);
    await getDb().delete(syncOutbox);
  });

  it("inserts a device-token row and an outbox row atomically", async () => {
    const result = await dbStore.deviceTokens.register({
      token: "token-1",
      platform: "ios",
      userId: "user_1",
    });

    expect(result).toEqual({ enqueued: true });
    const tokens = await tokenRows();
    expect(tokens).toHaveLength(1);
    expect(tokens[0]).toMatchObject({
      token: "token-1",
      platform: "ios",
      userId: "user_1",
      active: true,
    });
    expect(await outboxRows()).toMatchObject([
      {
        subject: "user_1",
        kind: "device-token",
        payload: { token: "token-1", platform: "ios" },
      },
    ]);
  });

  it("treats an unchanged re-registration as a no-op with no new outbox row", async () => {
    await dbStore.deviceTokens.register({
      token: "token-1",
      platform: "ios",
      userId: "user_1",
    });
    const result = await dbStore.deviceTokens.register({
      token: "token-1",
      platform: "ios",
      userId: "user_1",
    });

    expect(result).toEqual({ enqueued: false });
    expect(await tokenRows()).toHaveLength(1);
    // Only the first registration enqueued.
    expect(await outboxRows()).toHaveLength(1);
  });

  it("tombstones the old owner and enqueues both users when a token moves accounts", async () => {
    await dbStore.deviceTokens.register({
      token: "shared",
      platform: "android",
      userId: "user_old",
    });
    await getDb().delete(syncOutbox);

    const result = await dbStore.deviceTokens.register({
      token: "shared",
      platform: "android",
      userId: "user_new",
    });

    expect(result).toEqual({ enqueued: true });
    const rows = await tokenRows();
    // One tombstone (old owner) + one active (new owner) for the same token.
    expect(rows.map((r) => ({ userId: r.userId, active: r.active }))).toEqual(
      expect.arrayContaining([
        { userId: "user_old", active: false },
        { userId: "user_new", active: true },
      ]),
    );
    const rowsOut = await outboxRows();
    const subjects = rowsOut
      .map((r) => r.subject)
      .toSorted((a, b) => a.localeCompare(b));
    expect(subjects).toEqual(["user_new", "user_old"]);
  });

  it("projects a user's active tokens and tombstones", async () => {
    await dbStore.deviceTokens.register({
      token: "a",
      platform: "ios",
      userId: "user_1",
    });
    await dbStore.deviceTokens.register({
      token: "b",
      platform: "android",
      userId: "user_1",
    });
    // Moving "a" to user_2 tombstones user_1's "a".
    await dbStore.deviceTokens.register({
      token: "a",
      platform: "ios",
      userId: "user_2",
    });

    const rows = await dbStore.deviceTokens.listForProjection("user_1");
    expect(
      rows
        .map((r) => ({ token: r.token, active: r.active }))
        .toSorted((x, y) => x.token.localeCompare(y.token)),
    ).toEqual([
      { token: "a", active: false },
      { token: "b", active: true },
    ]);
  });

  it("reactivates a user's tombstoned row when they re-register the same token", async () => {
    await dbStore.deviceTokens.register({
      token: "t",
      platform: "ios",
      userId: "user_1",
    });
    // Moving to user_2 tombstones user_1's row.
    await dbStore.deviceTokens.register({
      token: "t",
      platform: "ios",
      userId: "user_2",
    });
    // user_1 signs back in on the same device.
    const result = await dbStore.deviceTokens.register({
      token: "t",
      platform: "ios",
      userId: "user_1",
    });

    expect(result).toEqual({ enqueued: true });
    const rows = await tokenRows();
    expect(rows.find((r) => r.userId === "user_1")?.active).toBe(true);
    expect(rows.find((r) => r.userId === "user_2")?.active).toBe(false);
  });

  it("tombstoneStale retires active tokens unseen since the cutoff and enqueues their removal", async () => {
    await dbStore.deviceTokens.register({
      token: "stale",
      platform: "ios",
      userId: "user_1",
    });
    await dbStore.deviceTokens.register({
      token: "fresh",
      platform: "ios",
      userId: "user_2",
    });
    // Backdate one token's last_seen well past the cutoff.
    await getDb()
      .update(deviceTokens)
      .set({ lastSeenAt: new Date("2000-01-01T00:00:00Z") })
      .where(eq(deviceTokens.token, "stale"));
    await getDb().delete(syncOutbox);

    const count = await dbStore.deviceTokens.tombstoneStale(
      new Date("2020-01-01T00:00:00Z"),
      100,
    );

    expect(count).toBe(1);
    const rows = await tokenRows();
    const staleRow = rows.find((r) => r.token === "stale");
    const freshRow = rows.find((r) => r.token === "fresh");
    expect(staleRow?.active).toBe(false);
    expect(freshRow?.active).toBe(true);
    expect(await outboxRows()).toMatchObject([
      { subject: "user_1", kind: "device-token" },
    ]);
  });

  it("deleteTombstone removes only an inactive row", async () => {
    await dbStore.deviceTokens.register({
      token: "a",
      platform: "ios",
      userId: "user_1",
    });
    // Active row: deleteTombstone must not remove it.
    await dbStore.deviceTokens.deleteTombstone("user_1", "a");
    expect(await tokenRows()).toHaveLength(1);

    await dbStore.deviceTokens.register({
      token: "a",
      platform: "ios",
      userId: "user_2",
    });
    // user_1's row is now a tombstone; deleteTombstone removes it.
    await dbStore.deviceTokens.deleteTombstone("user_1", "a");
    const remaining = await tokenRows();
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.userId).toBe("user_2");
  });

  it("deleteTombstonesForUser removes only that user's tombstones", async () => {
    await dbStore.deviceTokens.register({
      token: "a",
      platform: "ios",
      userId: "user_1",
    });
    await dbStore.deviceTokens.register({
      token: "b",
      platform: "ios",
      userId: "user_1",
    });
    // Moving "a" to user_2 tombstones user_1's copy.
    await dbStore.deviceTokens.register({
      token: "a",
      platform: "ios",
      userId: "user_2",
    });

    await dbStore.deviceTokens.deleteTombstonesForUser("user_1");

    const rows = await tokenRows();
    expect(
      rows
        .map((r) => ({ userId: r.userId, token: r.token, active: r.active }))
        .toSorted((x, y) =>
          `${x.userId}:${x.token}`.localeCompare(`${y.userId}:${y.token}`),
        ),
    ).toEqual([
      { userId: "user_1", token: "b", active: true },
      { userId: "user_2", token: "a", active: true },
    ]);
  });
});
