import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

const mockDrainOutbox = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
}));

const mockSources = vi.hoisted<Record<string, MessageSource<unknown>>>(
  () => ({}),
);
vi.mock("@/lib/message-inbox/sources", () => ({
  messageSources: mockSources,
}));

import { getDb } from "@/lib/db/db";
import { messageInbox } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";
import { drainMessageInbox } from "@/lib/message-inbox/drain";
import type { MessageSource } from "@/lib/message-inbox/sources";

const BUDGET_MS = 60_000;

type StubPayload = { id: string };

function registerStub(
  name: string,
  overrides: Partial<MessageSource<StubPayload>> = {},
): void {
  mockSources[name] = {
    parse: (payload) =>
      typeof payload === "object" && payload != null && "id" in payload
        ? payload
        : null,
    process: () => Promise.resolve({ outcome: "done" }),
    ...overrides,
  } as MessageSource<unknown>;
}

async function enqueueStub(
  source: string,
  messageId: string,
  groupKey?: string,
  payload?: unknown,
): Promise<void> {
  await dbStore.messageInbox.enqueue({
    source,
    messageId,
    groupKey: groupKey ?? messageId,
    payload: payload ?? { id: messageId },
  });
}

const inboxRows = () => getDb().select().from(messageInbox);

describe("drainMessageInbox", () => {
  beforeEach(async () => {
    await getDb().delete(messageInbox);
    for (const key of Object.keys(mockSources)) {
      delete mockSources[key];
    }
    mockDrainOutbox.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("marks a row done and sets processedAt when the processor succeeds", async () => {
    registerStub("stub");
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("done");
    expect(row.processedAt).not.toBeNull();
  });

  it("increments attempts and backs off on retry, staying pending", async () => {
    registerStub("stub", {
      process: () => Promise.resolve({ outcome: "retry", reason: "transient" }),
    });
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("pending");
    expect(row.attempts).toBe(1);
    expect(row.lastError).toBe("transient");
    expect(row.nextAttemptAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("treats a thrown error the same as an explicit retry", async () => {
    registerStub("stub", {
      // eslint-disable-next-line @typescript-eslint/require-await -- the throw is the point of the stub
      process: async () => {
        throw new Error("boom");
      },
    });
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("pending");
    expect(row.attempts).toBe(1);
    expect(row.lastError).toBe("boom");
  });

  it("dead-letters a row that fails at its source's maxAttempts", async () => {
    registerStub("stub", {
      process: () =>
        Promise.resolve({ outcome: "retry", reason: "still failing" }),
      maxAttempts: 1,
    });
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("dead");
    expect(row.attempts).toBe(1);
    expect(row.processedAt).not.toBeNull();
  });

  it("dead-letters immediately for an unknown source", async () => {
    await enqueueStub("no-such-source", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("dead");
    expect(row.attempts).toBe(0);
    expect(row.lastError).toMatch(/Unknown message_inbox source/);
  });

  it("dead-letters immediately when parse returns null", async () => {
    registerStub("stub", { parse: () => null });
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("dead");
    expect(row.attempts).toBe(0);
  });

  it("does not claim a row whose next_attempt_at is in the future", async () => {
    registerStub("stub");
    await enqueueStub("stub", "msg-1");
    await getDb()
      .update(messageInbox)
      .set({ nextAttemptAt: new Date(Date.now() + 60_000) });

    await drainMessageInbox(BUDGET_MS);

    const [row] = await inboxRows();
    expect(row.status).toBe("pending");
  });

  it("processes rows in the same group in order, stopping at the first failure", async () => {
    const processed: string[] = [];
    registerStub("stub", {
      process: (payload) => {
        const { id } = payload;
        processed.push(id);
        return Promise.resolve(
          id === "b"
            ? { outcome: "retry", reason: "fails here" }
            : { outcome: "done" },
        );
      },
    });
    await enqueueStub("stub", "a", "group-1", { id: "a" });
    await enqueueStub("stub", "b", "group-1", { id: "b" });
    await enqueueStub("stub", "c", "group-1", { id: "c" });

    await drainMessageInbox(BUDGET_MS);

    expect(processed).toEqual(["a", "b"]);
    const rows = await inboxRows();
    const byMessageId = new Map(rows.map((row) => [row.messageId, row]));
    expect(byMessageId.get("a")?.status).toBe("done");
    expect(byMessageId.get("b")?.status).toBe("pending");
    expect(byMessageId.get("b")?.attempts).toBe(1);
    // c is time-eligible but the claim guard keeps it unclaimable while its
    // earlier group-mate b is pending, so it was never attempted.
    expect(byMessageId.get("c")?.status).toBe("pending");
    expect(byMessageId.get("c")?.attempts).toBe(0);
    expect(byMessageId.get("c")?.nextAttemptAt.getTime()).toBeLessThanOrEqual(
      Date.now(),
    );
  });

  it("does not let a row arriving later jump ahead of a backed-off group-mate", async () => {
    const processed: string[] = [];
    let failB = true;
    registerStub("stub", {
      process: (payload) => {
        const { id } = payload;
        processed.push(id);
        return Promise.resolve(
          id === "b" && failB
            ? { outcome: "retry", reason: "transient" }
            : { outcome: "done" },
        );
      },
    });
    await enqueueStub("stub", "b", "group-1", { id: "b" });
    await drainMessageInbox(BUDGET_MS);
    expect(processed).toEqual(["b"]);

    // d arrives in the same group while b is backing off; e is unrelated.
    await enqueueStub("stub", "d", "group-1", { id: "d" });
    await enqueueStub("stub", "e", "group-2", { id: "e" });
    await drainMessageInbox(BUDGET_MS);

    // d stayed blocked behind b; e processed independently.
    expect(processed).toEqual(["b", "e"]);
    const midRows = await inboxRows();
    let byMessageId = new Map(midRows.map((row) => [row.messageId, row]));
    expect(byMessageId.get("d")?.status).toBe("pending");
    expect(byMessageId.get("d")?.attempts).toBe(0);
    expect(byMessageId.get("e")?.status).toBe("done");

    // Once b's backoff expires and it succeeds, d follows in order.
    failB = false;
    await getDb()
      .update(messageInbox)
      .set({ nextAttemptAt: new Date(Date.now() - 1000) })
      .where(eq(messageInbox.messageId, "b"));
    await drainMessageInbox(BUDGET_MS);

    expect(processed).toEqual(["b", "e", "b", "d"]);
    const finalRows = await inboxRows();
    byMessageId = new Map(finalRows.map((row) => [row.messageId, row]));
    expect(byMessageId.get("b")?.status).toBe("done");
    expect(byMessageId.get("d")?.status).toBe("done");
  });

  it("does not wedge later group rows behind a permanently dead one", async () => {
    const processed: string[] = [];
    registerStub("stub", {
      process: (payload) => {
        const { id } = payload;
        processed.push(id);
        return Promise.resolve(
          id === "b"
            ? { outcome: "retry", reason: "fails here" }
            : { outcome: "done" },
        );
      },
      maxAttempts: 1,
    });
    await enqueueStub("stub", "a", "group-1", { id: "a" });
    await enqueueStub("stub", "b", "group-1", { id: "b" });
    await enqueueStub("stub", "c", "group-1", { id: "c" });

    await drainMessageInbox(BUDGET_MS);

    expect(processed).toEqual(["a", "b", "c"]);
    const rows = await inboxRows();
    const byMessageId = new Map(rows.map((row) => [row.messageId, row]));
    expect(byMessageId.get("a")?.status).toBe("done");
    expect(byMessageId.get("b")?.status).toBe("dead");
    expect(byMessageId.get("c")?.status).toBe("done");
  });

  it("processes rows in different groups independently", async () => {
    registerStub("stub", {
      process: (payload) => {
        const { id } = payload;
        return Promise.resolve(
          id === "group-a-msg"
            ? { outcome: "retry", reason: "fails here" }
            : { outcome: "done" },
        );
      },
    });
    await enqueueStub("stub", "group-a-msg", "group-a", {
      id: "group-a-msg",
    });
    await enqueueStub("stub", "group-b-msg", "group-b", {
      id: "group-b-msg",
    });

    await drainMessageInbox(BUDGET_MS);

    const rows = await inboxRows();
    const byMessageId = new Map(rows.map((row) => [row.messageId, row]));
    expect(byMessageId.get("group-a-msg")?.status).toBe("pending");
    expect(byMessageId.get("group-b-msg")?.status).toBe("done");
  });

  it("claims nothing when the budget is already spent", async () => {
    registerStub("stub");
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(0);

    const [row] = await inboxRows();
    expect(row.status).toBe("pending");
  });

  it("chains into drainOutbox only when a sweep processed something", async () => {
    await drainMessageInbox(BUDGET_MS);
    expect(mockDrainOutbox).not.toHaveBeenCalled();

    registerStub("stub");
    await enqueueStub("stub", "msg-1");
    await drainMessageInbox(BUDGET_MS);
    expect(mockDrainOutbox).toHaveBeenCalledTimes(1);
  });

  it("warns when a drain takes more than a minute", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const realNow = Date.now.bind(Date);
    let clockSkewMs = 0;
    const nowSpy = vi
      .spyOn(Date, "now")
      .mockImplementation(() => realNow() + clockSkewMs);
    registerStub("stub", {
      process: () => {
        clockSkewMs = 61_000;
        return Promise.resolve({ outcome: "done" });
      },
    });
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    expect(warnSpy).toHaveBeenCalledWith(
      "[drain-message-inbox] slow drain",
      expect.objectContaining({ budgetMs: BUDGET_MS }),
    );
    nowSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("logs an error when a drain takes more than ten minutes", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const realNow = Date.now.bind(Date);
    let clockSkewMs = 0;
    const nowSpy = vi
      .spyOn(Date, "now")
      .mockImplementation(() => realNow() + clockSkewMs);
    registerStub("stub", {
      process: () => {
        clockSkewMs = 601_000;
        return Promise.resolve({ outcome: "done" });
      },
    });
    await enqueueStub("stub", "msg-1");

    await drainMessageInbox(BUDGET_MS);

    expect(errorSpy).toHaveBeenCalledWith(
      "[drain-message-inbox] drain ran far past expectations",
      expect.objectContaining({ budgetMs: BUDGET_MS }),
    );
    expect(warnSpy).not.toHaveBeenCalled();
    nowSpy.mockRestore();
    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});

describe("dbStore.messageInbox.prune", () => {
  beforeEach(async () => {
    await getDb().delete(messageInbox);
  });

  it("removes done rows older than 30 days and dead rows older than 90, keeping the rest", async () => {
    await getDb()
      .insert(messageInbox)
      .values([
        {
          source: "stub",
          messageId: "old-done",
          groupKey: "old-done",
          payload: {},
          status: "done",
          processedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000),
        },
        {
          source: "stub",
          messageId: "recent-done",
          groupKey: "recent-done",
          payload: {},
          status: "done",
          processedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
        {
          source: "stub",
          messageId: "old-dead",
          groupKey: "old-dead",
          payload: {},
          status: "dead",
          processedAt: new Date(Date.now() - 91 * 24 * 60 * 60 * 1000),
        },
        {
          source: "stub",
          messageId: "recent-dead",
          groupKey: "recent-dead",
          payload: {},
          status: "dead",
          processedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
          source: "stub",
          messageId: "still-pending",
          groupKey: "still-pending",
          payload: {},
          status: "pending",
        },
      ]);

    await dbStore.messageInbox.prune();

    const rows = await inboxRows();
    const remaining = rows
      .map((row) => row.messageId)
      .toSorted((a, b) => a.localeCompare(b));
    expect(remaining).toEqual(
      ["recent-dead", "recent-done", "still-pending"].toSorted((a, b) =>
        a.localeCompare(b),
      ),
    );
  });
});
