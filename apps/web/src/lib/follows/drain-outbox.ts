import { getDb } from "@/lib/db/db";
import type { DbTx } from "@/lib/db/db";
import { dbStore } from "@/lib/db/store";
import { customerioDestination } from "@/lib/follows/destinations/customerio";
import { recombeeDestination } from "@/lib/follows/destinations/recombee";
import { emitTrackEvent } from "@/lib/follows/destinations/rudderstack";
import { getOutboxKind } from "@/lib/follows/outbox-kinds";
import type { OutboxRow } from "@/lib/follows/outbox-kinds";
import type { StateDestination, TrackEvent } from "@/lib/follows/types";

/**
 * The platform's maxDuration kill is the real timeout in this system; the
 * drain must always exit on its own terms before it, so route budgets are
 * (maxDuration − this buffer). A subject's worst-case sync must fit inside
 * the buffer — enforced by the per-request timeouts on every destination call.
 */
export const DRAIN_DEADLINE_BUFFER_SECONDS = 15;

const BATCH_SIZE = 200;
const SUBJECT_CONCURRENCY = 4;
const RUDDERSTACK_DESTINATION = "rudderstack";

/** Derive a drain budget from the calling route's exported `maxDuration`. */
export function drainBudgetMs(maxDurationSeconds: number): number {
  return (maxDurationSeconds - DRAIN_DEADLINE_BUFFER_SECONDS) * 1000;
}

export type DrainDependencies = {
  stateDestinations: StateDestination[];
  emitEvent: (event: TrackEvent) => Promise<void>;
};

const defaultDependencies: DrainDependencies = {
  stateDestinations: [recombeeDestination, customerioDestination],
  emitEvent: emitTrackEvent,
};

/**
 * Sweeps the entire sync_outbox backlog (not just the caller's rows) until it
 * is empty or the budget runs out. Safe to run concurrently: SKIP LOCKED
 * partitions the backlog and per-subject advisory locks serialize pushes, so
 * a failed drain is healed by the next write from anyone or the hourly cron.
 */
export async function drainOutbox(
  budgetMs: number,
  dependencies: DrainDependencies = defaultDependencies,
): Promise<void> {
  const deadline = Date.now() + budgetMs;

  try {
    // In-process chaining until the backlog is empty or the deadline hits.
    for (;;) {
      if (Date.now() >= deadline) {
        return;
      }
      const outcome = await getDb().transaction(async (tx) => {
        const rows = await dbStore.syncOutbox.claim(tx, BATCH_SIZE);
        if (rows.length === 0) {
          return "backlog-empty";
        }
        let syncedSubjects = 0;
        await forEachWithConcurrency(
          groupBySubject(rows),
          SUBJECT_CONCURRENCY,
          async (group) => {
            // Stop mid-batch too: finished subjects commit, the rest unlock.
            if (Date.now() >= deadline) {
              return;
            }
            if (await syncSubject(tx, group, dependencies)) {
              syncedSubjects += 1;
            }
          },
        );
        // A pass that moved nothing would only re-claim the same stuck rows;
        // exit and let the next write or the hourly cron retry instead of
        // burning the budget hot-looping.
        return syncedSubjects > 0 ? "progressed" : "stuck";
      });
      if (outcome !== "progressed") {
        return;
      }
    }
  } catch (error) {
    // A DB-level failure aborts this sweep; claimed rows unlocked on rollback
    // and the next write or the hourly cron retries.
    // eslint-disable-next-line no-console
    console.error("[drain-outbox] sweep failed", error);
  }
}

type SubjectGroup = {
  subject: string;
  rows: OutboxRow[];
};

function groupBySubject(rows: OutboxRow[]): SubjectGroup[] {
  const groups = new Map<string, OutboxRow[]>();
  for (const row of rows) {
    const group = groups.get(row.subject);
    if (group == null) {
      groups.set(row.subject, [row]);
    } else {
      group.push(row);
    }
  }
  return [...groups].map(([subject, subjectRows]) => ({
    subject,
    rows: subjectRows,
  }));
}

async function syncSubject(
  tx: DbTx,
  { subject, rows }: SubjectGroup,
  dependencies: DrainDependencies,
): Promise<boolean> {
  try {
    const kinds = rows.map((row) => getOutboxKind(row.kind));
    const firstKind = kinds[0];
    if (firstKind == null || kinds.includes(undefined)) {
      throw new Error(`Unknown sync_outbox kind for subject ${subject}`);
    }

    // Another drain owns this subject; its rows stay for the next pass.
    if (!(await dbStore.syncOutbox.tryAdvisoryXactLock(tx, subject))) {
      return false;
    }

    const maxId = Math.max(...rows.map((row) => row.id));
    const dirtied = new Set(kinds.flatMap((kind) => kind?.destinations ?? []));
    const watermarks = await dbStore.destinationSyncState.watermarksForSubject(
      tx,
      subject,
    );

    // STATE legs first, so event-triggered campaigns see fresh attributes.
    // The projector reads Postgres AFTER the claim, so it can't miss anything.
    const pendingStateDestinations = dependencies.stateDestinations.filter(
      (destination) =>
        dirtied.has(destination.name) &&
        (watermarks.get(destination.name) ?? 0) < maxId,
    );
    for (const destination of pendingStateDestinations) {
      await destination.push({ type: firstKind.subjectType, id: subject });
      await dbStore.destinationSyncState.upsert(
        tx,
        subject,
        destination.name,
        maxId,
      );
    }

    // EVENT leg second — per row, in id order; the watermark prevents
    // re-emission on retry (Customer.io events can trigger campaigns, so a
    // duplicate event is a duplicate email).
    const eventWatermark = watermarks.get(RUDDERSTACK_DESTINATION) ?? 0;
    const pendingEventRows = rows
      .filter((row) => row.id > eventWatermark)
      .toSorted((a, b) => a.id - b.id);
    for (const row of pendingEventRows) {
      const event = getOutboxKind(row.kind)?.toEvent?.(row.payload, row);
      if (event != null) {
        await dependencies.emitEvent(event);
      }
    }
    await dbStore.destinationSyncState.upsert(
      tx,
      subject,
      RUDDERSTACK_DESTINATION,
      maxId,
    );

    await dbStore.syncOutbox.deleteRows(
      tx,
      rows.map((row) => row.id),
    );
    return true;
  } catch (error) {
    // Leave this subject's rows (they unlock at COMMIT and retry on the next
    // drain); other subjects continue. Watermarks already upserted for
    // destinations that succeeded persist, so only the failed legs retry.
    // eslint-disable-next-line no-console
    console.error(`[drain-outbox] sync failed for a subject`, error);
    return false;
  }
}

async function forEachWithConcurrency<T>(
  items: T[],
  limit: number,
  run: (item: T) => Promise<void>,
): Promise<void> {
  const queue = [...items];
  const workers = Array.from(
    { length: Math.min(limit, queue.length) },
    async () => {
      for (let item = queue.shift(); item != null; item = queue.shift()) {
        await run(item);
      }
    },
  );
  await Promise.all(workers);
}
