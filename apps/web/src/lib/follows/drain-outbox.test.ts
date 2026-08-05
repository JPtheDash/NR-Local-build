import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { destinationSyncState, syncOutbox } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";
import {
  DRAIN_DEADLINE_BUFFER_SECONDS,
  drainBudgetMs,
  drainOutbox,
} from "@/lib/follows/drain-outbox";
import type { DrainDependencies } from "@/lib/follows/drain-outbox";
import type { OutboxSubject, TrackEvent } from "@/lib/follows/types";

const BUDGET_MS = 60_000;

type Call =
  | { kind: "push"; destination: string; subject: OutboxSubject }
  | { kind: "event"; event: TrackEvent };

function makeDependencies(
  names: string[] = ["recombee", "customerio"],
  options: {
    failFor?: (destination: string, subject: OutboxSubject) => boolean;
    onPush?: (destination: string, subject: OutboxSubject) => Promise<void>;
  } = {},
): { dependencies: DrainDependencies; calls: Call[] } {
  const calls: Call[] = [];
  return {
    calls,
    dependencies: {
      stateDestinations: names.map((name) => ({
        name,
        push: async (subject) => {
          if (options.failFor?.(name, subject) === true) {
            throw new Error(`push failed: ${name}/${subject.id}`);
          }
          calls.push({ kind: "push", destination: name, subject });
          await options.onPush?.(name, subject);
        },
      })),
      emitEvent: (event) => {
        calls.push({ kind: "event", event });
        return Promise.resolve();
      },
    },
  };
}

async function enqueueFollow(
  userId: string,
  targetId: string,
  active = true,
): Promise<void> {
  await dbStore.follows.setFollow({
    userId,
    targetType: "author",
    targetId,
    active,
    anonymousId: null,
  });
}

const outboxRows = () => getDb().select().from(syncOutbox);

describe("drainOutbox", () => {
  beforeEach(async () => {
    await getDb().delete(syncOutbox);
    await getDb().delete(destinationSyncState);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("derives the budget from the route's maxDuration minus the shared buffer", () => {
    expect(DRAIN_DEADLINE_BUFFER_SECONDS).toBe(15);
    expect(drainBudgetMs(60)).toBe(45_000);
    expect(drainBudgetMs(300)).toBe(285_000);
  });

  it("coalesces N rows per subject into one push per dirtied destination", async () => {
    await enqueueFollow("user_1", "author-1");
    await enqueueFollow("user_1", "author-2");
    await enqueueFollow("user_1", "author-3");

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(BUDGET_MS, dependencies);

    const pushes = calls.filter((call) => call.kind === "push");
    expect(pushes).toHaveLength(2);
    expect(
      pushes
        .map((push) => push.destination)
        .toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(["customerio", "recombee"]);
    expect(pushes[0]?.subject).toEqual({ type: "user", id: "user_1" });
    expect(await outboxRows()).toEqual([]);
  });

  it("only pushes destinations dirtied by the claimed kinds", async () => {
    await enqueueFollow("user_1", "author-1");

    const { dependencies, calls } = makeDependencies([
      "recombee",
      "customerio",
      "viafoura",
    ]);
    await drainOutbox(BUDGET_MS, dependencies);

    const destinations = calls
      .filter((call) => call.kind === "push")
      .map((call) => call.destination);
    expect(destinations).not.toContain("viafoura");
    expect(destinations.toSorted((a, b) => a.localeCompare(b))).toEqual([
      "customerio",
      "recombee",
    ]);
  });

  it("pushes state before emitting events, and one event per row", async () => {
    await enqueueFollow("user_1", "author-1");
    await enqueueFollow("user_1", "author-2", false);

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(BUDGET_MS, dependencies);

    const kinds = calls.map((call) => call.kind);
    expect(kinds).toEqual(["push", "push", "event", "event"]);

    const events = calls.filter((call) => call.kind === "event");
    expect(events[0]?.event).toMatchObject({
      event: "Follow Changed",
      userId: "user_1",
      properties: { targetType: "author", targetId: "author-1", active: true },
    });
    expect(events[0]?.event.messageId).toMatch(/^sync-outbox-\d+$/);
    expect(events[1]?.event.properties).toMatchObject({
      targetId: "author-2",
      active: false,
    });
  });

  it("emits nothing for kinds without toEvent", async () => {
    await dbStore.syncOutbox.enqueue("user_1", "follow-reconcile", {
      reason: "backfill",
    });

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(BUDGET_MS, dependencies);

    expect(calls.filter((call) => call.kind === "event")).toEqual([]);
    expect(calls.filter((call) => call.kind === "push")).toHaveLength(2);
    expect(await outboxRows()).toEqual([]);
  });

  it("skips subjects whose advisory lock is held elsewhere, leaving their rows", async () => {
    await enqueueFollow("user_1", "author-1");
    await enqueueFollow("user_2", "author-1");

    const lockSpy = vi
      .spyOn(dbStore.syncOutbox, "tryAdvisoryXactLock")
      .mockImplementation((_tx, subject) =>
        Promise.resolve(subject !== "user_1"),
      );

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(BUDGET_MS, dependencies);
    lockSpy.mockRestore();

    const pushedSubjects = calls
      .filter((call) => call.kind === "push")
      .map((call) => call.subject.id);
    expect(pushedSubjects).not.toContain("user_1");
    const remaining = await outboxRows();
    expect(remaining.map((row) => row.subject)).toEqual(["user_1"]);
  });

  it("leaves only the failing subject's rows on partial failure", async () => {
    await enqueueFollow("user_1", "author-1");
    await enqueueFollow("user_2", "author-1");

    const { dependencies } = makeDependencies(["recombee", "customerio"], {
      failFor: (destination, subject) =>
        destination === "customerio" && subject.id === "user_2",
    });
    await drainOutbox(BUDGET_MS, dependencies);

    const remaining = await outboxRows();
    expect(remaining.map((row) => row.subject)).toEqual(["user_2"]);

    // The destination that succeeded for user_2 keeps its watermark, so the
    // retry only re-pushes the failed leg's destination state.
    const watermarks = await getDb().select().from(destinationSyncState);
    const user2Recombee = watermarks.find(
      (row) => row.subject === "user_2" && row.destination === "recombee",
    );
    expect(user2Recombee).toBeDefined();
  });

  it("does not re-emit events already covered by the rudderstack watermark", async () => {
    await enqueueFollow("user_1", "author-1");
    const [firstRow] = await outboxRows();
    await getDb().transaction(async (tx) => {
      await dbStore.destinationSyncState.upsert(
        tx,
        "user_1",
        "rudderstack",
        firstRow.id,
      );
    });
    await enqueueFollow("user_1", "author-2");

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(BUDGET_MS, dependencies);

    const events = calls.filter((call) => call.kind === "event");
    expect(events).toHaveLength(1);
    expect(events[0]?.event.properties).toMatchObject({
      targetId: "author-2",
    });
  });

  it("skips state pushes already covered by the destination watermark but still deletes", async () => {
    await enqueueFollow("user_1", "author-1");
    const rows = await outboxRows();
    const maxId = rows[0].id;
    await getDb().transaction(async (tx) => {
      await dbStore.destinationSyncState.upsert(
        tx,
        "user_1",
        "recombee",
        maxId,
      );
      await dbStore.destinationSyncState.upsert(
        tx,
        "user_1",
        "customerio",
        maxId,
      );
      await dbStore.destinationSyncState.upsert(
        tx,
        "user_1",
        "rudderstack",
        maxId,
      );
    });

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(BUDGET_MS, dependencies);

    expect(calls).toEqual([]);
    expect(await outboxRows()).toEqual([]);
  });

  // Rows inserted while a subject sync is in flight have id > maxId, are not
  // in the claimed set, and survive because deletion is by claimed ids only —
  // asserted at the store level; pglite's single session cannot interleave a
  // concurrent insert with an open claim transaction to simulate it here.

  it("claims nothing when the budget is already spent", async () => {
    await enqueueFollow("user_1", "author-1");

    const { dependencies, calls } = makeDependencies();
    await drainOutbox(0, dependencies);

    expect(calls).toEqual([]);
    expect(await outboxRows()).toHaveLength(1);
  });

  it("starts no new subject once the deadline passes mid-batch", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    for (let index = 1; index <= 5; index += 1) {
      await enqueueFollow(`user_${index}`, "author-1");
    }

    const { dependencies, calls } = makeDependencies(["recombee"], {
      onPush: () => {
        // The first pushes burn the whole budget: workers that free up must
        // not start their next subject.
        vi.setSystemTime(Date.now() + BUDGET_MS + 1);
        return Promise.resolve();
      },
    });
    await drainOutbox(BUDGET_MS, dependencies);

    const pushedSubjects = new Set(
      calls.filter((call) => call.kind === "push").map((c) => c.subject.id),
    );
    expect(pushedSubjects.size).toBeLessThanOrEqual(4);
    const remaining = await outboxRows();
    expect(remaining.length).toBeGreaterThanOrEqual(1);
  });
});
