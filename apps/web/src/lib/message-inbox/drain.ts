import { getDb } from "@/lib/db/db";
import type { DbTx } from "@/lib/db/db";
import { dbStore } from "@/lib/db/store";
import type { MessageInboxRow } from "@/lib/db/store";
import { drainOutbox } from "@/lib/follows/drain-outbox";
import { messageSources } from "@/lib/message-inbox/sources";
import type { MessageSource } from "@/lib/message-inbox/sources";

const BATCH_SIZE = 200;
const GROUP_CONCURRENCY = 4;
const DEFAULT_MAX_ATTEMPTS = 10;
const MAX_BACKOFF_MS = 6 * 60 * 60 * 1000;
const SLOW_DRAIN_WARN_MS = 60 * 1000;
const SLOW_DRAIN_ERROR_MS = 10 * 60 * 1000;

function backoffMs(attempts: number): number {
  return Math.min(2 ** attempts * 60_000, MAX_BACKOFF_MS);
}

/**
 * Sweeps the entire message_inbox backlog (not just the caller's rows) until
 * it is empty or the budget runs out, then chains into drainOutbox: sources
 * such as Customer.io enqueue sync_outbox rows as a side effect, and this
 * keeps that fan-out flowing from the same wake-on-write/cron triggers.
 */
export async function drainMessageInbox(budgetMs: number): Promise<void> {
  const startedAt = Date.now();
  const deadline = startedAt + budgetMs;
  let everProgressed = false;

  try {
    for (;;) {
      if (Date.now() >= deadline) {
        break;
      }
      const outcome = await getDb().transaction(async (tx) => {
        const rows = await dbStore.messageInbox.claim(tx, BATCH_SIZE);
        if (rows.length === 0) {
          return "backlog-empty";
        }
        let handledGroups = 0;
        await forEachWithConcurrency(
          groupByGroupKey(rows),
          GROUP_CONCURRENCY,
          async (group) => {
            if (Date.now() >= deadline) {
              return;
            }
            if (await handleGroup(tx, group, deadline)) {
              handledGroups += 1;
            }
          },
        );
        // A pass that handled no group only re-claims the same contended
        // rows; exit and let the next write or the cron backstop retry.
        return handledGroups > 0 ? "progressed" : "stuck";
      });
      if (outcome !== "progressed") {
        break;
      }
      everProgressed = true;
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("[drain-message-inbox] sweep failed", error);
  }

  if (everProgressed) {
    // A long inbox sweep can leave this zero budget; sync_outbox rows then
    // wait for the hourly follows cron rather than extending past deadline.
    await drainOutbox(Math.max(0, deadline - Date.now()));
  }

  logSlowDrain(Date.now() - startedAt, budgetMs);
}

// A slow drain means the backlog or a processor is outgrowing the budget;
// surface it before the platform's maxDuration kill turns it into rollbacks.
function logSlowDrain(elapsedMs: number, budgetMs: number): void {
  if (elapsedMs >= SLOW_DRAIN_ERROR_MS) {
    // eslint-disable-next-line no-console
    console.error("[drain-message-inbox] drain ran far past expectations", {
      elapsedMs,
      budgetMs,
    });
  } else if (elapsedMs >= SLOW_DRAIN_WARN_MS) {
    // eslint-disable-next-line no-console
    console.warn("[drain-message-inbox] slow drain", { elapsedMs, budgetMs });
  }
}

type MessageGroup = {
  source: string;
  groupKey: string;
  rows: MessageInboxRow[];
};

function groupByGroupKey(rows: MessageInboxRow[]): MessageGroup[] {
  const groups = new Map<string, MessageGroup>();
  for (const row of rows) {
    const key = `${row.source}:${row.groupKey}`;
    const group = groups.get(key);
    if (group == null) {
      groups.set(key, {
        source: row.source,
        groupKey: row.groupKey,
        rows: [row],
      });
    } else {
      group.rows.push(row);
    }
  }
  return groups.values().toArray();
}

// The claim's NOT EXISTS guard yields at most one row per group per pass, so
// this loop is usually a single iteration; it stays a loop so a future claim
// relaxation can't silently break in-group ordering.
async function handleGroup(
  tx: DbTx,
  group: MessageGroup,
  deadline: number,
): Promise<boolean> {
  // Another drain owns this group; its rows stay for the next pass.
  if (
    !(await dbStore.messageInbox.tryAdvisoryXactLock(
      tx,
      group.source,
      group.groupKey,
    ))
  ) {
    return false;
  }

  const orderedRows = group.rows.toSorted((a, b) => a.id - b.id);
  for (const row of orderedRows) {
    // Rows can each cost several external calls; without this check a large
    // group would run past the budget into the platform's maxDuration kill,
    // rolling back the whole pass. Unprocessed rows stay pending.
    if (Date.now() >= deadline) {
      break;
    }
    const result = await processRow(tx, row);
    if (result.status !== "done") {
      // retry: the claim guard keeps later group rows blocked behind this
      // row's backoff. dead: fails open — later rows claim on the next pass.
      break;
    }
  }
  return true;
}

async function runProcessor(
  source: MessageSource,
  payload: unknown,
): Promise<{ outcome: "done" } | { outcome: "retry"; reason: string }> {
  try {
    return await source.process(payload);
  } catch (error) {
    return {
      outcome: "retry",
      reason: error instanceof Error ? error.message : String(error),
    };
  }
}

type ProcessRowResult = { status: "done" | "dead" | "retry" };

async function processRow(
  tx: DbTx,
  row: MessageInboxRow,
): Promise<ProcessRowResult> {
  const source = messageSources[row.source];
  if (source == null) {
    const error = `Unknown message_inbox source: ${row.source}`;
    await dbStore.messageInbox.markDead(tx, row.id, error);
    // eslint-disable-next-line no-console
    console.error("[drain-message-inbox] dead-lettered", {
      source: row.source,
      messageId: row.messageId,
      error,
    });
    return { status: "dead" };
  }

  const parsed = source.parse(row.payload);
  if (parsed == null) {
    const error = "Payload failed source parse";
    await dbStore.messageInbox.markDead(tx, row.id, error);
    // eslint-disable-next-line no-console
    console.error("[drain-message-inbox] dead-lettered", {
      source: row.source,
      messageId: row.messageId,
      error,
    });
    return { status: "dead" };
  }

  const result = await runProcessor(source, parsed);
  if (result.outcome === "done") {
    await dbStore.messageInbox.markDone(tx, row.id);
    return { status: "done" };
  }

  const maxAttempts = source.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const newAttempts = row.attempts + 1;
  if (newAttempts >= maxAttempts) {
    await dbStore.messageInbox.markDead(tx, row.id, result.reason, newAttempts);
    // eslint-disable-next-line no-console
    console.error("[drain-message-inbox] dead-lettered", {
      source: row.source,
      messageId: row.messageId,
      attempts: newAttempts,
      error: result.reason,
    });
    return { status: "dead" };
  }

  const nextAttemptAt = new Date(Date.now() + backoffMs(newAttempts));
  await dbStore.messageInbox.markFailed(
    tx,
    row.id,
    result.reason,
    nextAttemptAt,
  );
  return { status: "retry" };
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
