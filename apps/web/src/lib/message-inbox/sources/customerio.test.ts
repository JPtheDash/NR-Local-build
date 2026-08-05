import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { newsletterSubscriptions, syncOutbox } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";
import { customerioMessageSource } from "@/lib/message-inbox/sources/customerio";

const unsubscribeEvent = {
  event_id: "01E4C4CT6YDC7Y5M7FE1GWWPQJ",
  metric: "unsubscribed",
  data: {
    email_address: "reader@example.com",
    identifiers: { email: "reader@example.com" },
  },
};

describe("customerioMessageSource.parse", () => {
  it("extracts the email for an unsubscribed event", () => {
    expect(customerioMessageSource.parse(unsubscribeEvent)).toEqual({
      email: "reader@example.com",
    });
  });

  it("rejects a non-unsubscribed metric", () => {
    expect(
      customerioMessageSource.parse({
        ...unsubscribeEvent,
        metric: "delivered",
      }),
    ).toBeNull();
  });

  it("rejects an event with no resolvable email", () => {
    expect(
      customerioMessageSource.parse({ ...unsubscribeEvent, data: {} }),
    ).toBeNull();
  });
});

describe("customerioMessageSource.process", () => {
  beforeEach(async () => {
    await getDb().delete(newsletterSubscriptions);
    await getDb().delete(syncOutbox);
  });

  it("flips every subscribed row for the email and fans out to sync_outbox", async () => {
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-1",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });
    await dbStore.newsletterSubscriptions.set({
      email: "reader@example.com",
      newsletterId: "nl-2",
      subscribed: true,
      userId: "user_1",
      anonymousId: null,
    });
    await getDb().delete(syncOutbox);

    await expect(
      customerioMessageSource.process({ email: "reader@example.com" }),
    ).resolves.toEqual({ outcome: "done" });

    const rows =
      await dbStore.newsletterSubscriptions.listByEmail("reader@example.com");
    expect(rows.every((row) => !row.subscribed)).toBe(true);
    const outbox = await getDb().select().from(syncOutbox);
    expect(outbox).toHaveLength(2);
  });

  it("is a no-op for an email with no subscriptions", async () => {
    await expect(
      customerioMessageSource.process({ email: "nobody@example.com" }),
    ).resolves.toEqual({ outcome: "done" });
    expect(await getDb().select().from(syncOutbox)).toEqual([]);
  });
});
