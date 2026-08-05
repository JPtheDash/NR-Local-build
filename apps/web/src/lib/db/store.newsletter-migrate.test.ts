import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { newsletterSubscriptions, syncOutbox } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";

const subRows = () => getDb().select().from(newsletterSubscriptions);
const outboxRows = () => getDb().select().from(syncOutbox);

describe("dbStore.newsletterSubscriptions.migrateAddress", () => {
  beforeEach(async () => {
    await getDb().delete(newsletterSubscriptions);
    await getDb().delete(syncOutbox);
  });

  it("moves live subscriptions, drops tombstones, and deletes every old row", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "old@example.com",
      newsletterId: "daily",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });
    await dbStore.newsletterSubscriptions.set({
      email: "old@example.com",
      newsletterId: "weekly",
      subscribed: false,
      userId: "user_1",
      anonymousId: null,
    });
    await getDb().delete(syncOutbox);

    await dbStore.newsletterSubscriptions.migrateAddress(
      "old@example.com",
      "new@example.com",
    );

    const rows = await subRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      email: "new@example.com",
      newsletterId: "daily",
      subscribed: true,
      userId: "user_1",
    });
    // One enqueue for the moved live sub, addressed to the new email.
    expect(await outboxRows()).toMatchObject([
      {
        subject: "new@example.com",
        kind: "newsletter",
        payload: { newsletterId: "daily", active: true },
      },
    ]);
  });

  it("lets an existing row on the new address win and does not enqueue for it", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "old@example.com",
      newsletterId: "daily",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });
    // The new address explicitly unsubscribed from daily; that stands.
    await dbStore.newsletterSubscriptions.set({
      email: "new@example.com",
      newsletterId: "daily",
      subscribed: false,
      userId: "user_1",
      anonymousId: null,
    });
    await getDb().delete(syncOutbox);

    await dbStore.newsletterSubscriptions.migrateAddress(
      "old@example.com",
      "new@example.com",
    );

    const rows = await subRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      email: "new@example.com",
      newsletterId: "daily",
      subscribed: false,
    });
    expect(await outboxRows()).toHaveLength(0);
  });

  it("no-ops when the old address has no rows", async () => {
    await dbStore.newsletterSubscriptions.migrateAddress(
      "old@example.com",
      "new@example.com",
    );
    expect(await subRows()).toHaveLength(0);
    expect(await outboxRows()).toHaveLength(0);
  });

  it("no-ops when the addresses normalize to the same email", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "old@example.com",
      newsletterId: "daily",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });
    await getDb().delete(syncOutbox);

    await dbStore.newsletterSubscriptions.migrateAddress(
      "Old@Example.com",
      "old@example.com",
    );

    expect(await subRows()).toHaveLength(1);
    expect(await outboxRows()).toHaveLength(0);
  });
});
