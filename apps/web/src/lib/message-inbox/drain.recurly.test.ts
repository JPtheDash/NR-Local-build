import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

// Only the recurly source is registered so this test exercises the real
// handleRecurlyWebhook without dragging in the other sources' import chains.
vi.mock("@/lib/message-inbox/sources", async () => {
  const { recurlyMessageSource } =
    await import("@/lib/message-inbox/sources/recurly");
  return { messageSources: { recurly: recurlyMessageSource } };
});

vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: vi.fn().mockResolvedValue(undefined),
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

const mockGetSubscription = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recurly/client", () => ({
  getRecurlyClient: () => ({ getSubscription: mockGetSubscription }),
  recurlyCodeId: (code: string) => `code-${code}`,
}));

const mockResolveClerkUserId = vi.hoisted(() => vi.fn());
vi.mock("@/lib/identity", () => ({
  resolveClerkUserIdFromRecurlyAccountId: mockResolveClerkUserId,
  resolveUserEmail: vi.fn().mockResolvedValue(null),
}));

const mockWriteLease = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("@/lib/entitlements", () => ({ writeLease: mockWriteLease }));

vi.mock("@/lib/recurly/intro-conversion", () => ({
  ensureIntroConversionScheduled: vi.fn().mockResolvedValue("skipped"),
}));

vi.mock("@/lib/email", () => ({
  sendEndOfGiftEmail: vi.fn(),
  sendPaymentFailureEmail: vi.fn(),
}));

vi.mock("@/lib/meter-store", () => ({ getMeterStore: vi.fn() }));

import { getDb } from "@/lib/db/db";
import { messageInbox } from "@/lib/db/schema";
import { drainMessageInbox } from "@/lib/message-inbox/drain";
import { enqueueMessage } from "@/lib/message-inbox/enqueue";

const BUDGET_MS = 60_000;

const subscriptionCreatedPayload = {
  id: "wh-e2e-1",
  object_type: "subscription",
  event_type: "created",
  uuid: "sub-e2e-1",
};

describe("message inbox end-to-end: the Recurly checkout race", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await getDb().delete(messageInbox);
    mockGetSubscription.mockResolvedValue({
      id: "sub-id-1",
      account: { id: "acct-1", email: "reader@example.com" },
      plan: { code: "nr-monthly" },
    });
  });

  it("retries an unresolvable event until the Clerk mapping appears, then completes it", async () => {
    // The webhook lands before checkout writes the Recurly→Clerk mapping.
    mockResolveClerkUserId.mockResolvedValue(null);
    await enqueueMessage({
      source: "recurly",
      messageId: "wh-e2e-1",
      groupKey: "sub-e2e-1",
      payload: subscriptionCreatedPayload,
    });

    await drainMessageInbox(BUDGET_MS);

    const [afterFirstDrain] = await getDb().select().from(messageInbox);
    expect(afterFirstDrain.status).toBe("pending");
    expect(afterFirstDrain.attempts).toBe(1);
    expect(afterFirstDrain.lastError).toBe("unresolvable");
    expect(afterFirstDrain.nextAttemptAt.getTime()).toBeGreaterThan(Date.now());
    expect(mockWriteLease).not.toHaveBeenCalled();

    // Checkout finishes; the mapping now resolves. Expire the backoff so the
    // next drain (in production: the cron) picks the row up.
    mockResolveClerkUserId.mockResolvedValue("user_e2e_1");
    await getDb()
      .update(messageInbox)
      .set({ nextAttemptAt: new Date(Date.now() - 1000) })
      .where(eq(messageInbox.messageId, "wh-e2e-1"));

    await drainMessageInbox(BUDGET_MS);

    const [afterSecondDrain] = await getDb().select().from(messageInbox);
    expect(afterSecondDrain.status).toBe("done");
    expect(afterSecondDrain.processedAt).not.toBeNull();
    expect(mockWriteLease).toHaveBeenCalledWith("user_e2e_1");
  });
});
