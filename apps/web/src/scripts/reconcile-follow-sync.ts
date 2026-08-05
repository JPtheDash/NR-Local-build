/**
 * On-demand full reconcile: batch-inserts reconcile outbox rows for every
 * subject with any follows/subscriptions, invoking drainOutbox() between
 * batches. Reuses the drain unchanged. For drift repair and for backfilling
 * NEW destinations (a new destination has no watermark rows, so nothing is
 * skipped).
 *
 * Run from apps/web: `pnpm reconcile:follows [reason]`
 */
import { dbStore } from "@/lib/db/store";
import { drainOutbox } from "@/lib/follows/drain-outbox";

const BATCH_SIZE = 500;
// No platform maxDuration applies to a CLI run; this bounds a single sweep
// between batches, not the script.
const SCRIPT_DRAIN_BUDGET_MS = 10 * 60 * 1000;

const log = (message: string) => {
  // eslint-disable-next-line no-console -- CLI progress output
  console.log(message);
};

const reason = process.argv[2] ?? "manual-reconcile";

let userTotal = 0;
for (let after: string | null = null; ;) {
  const userIds = await dbStore.follows.listDistinctUserIds(after, BATCH_SIZE);
  if (userIds.length === 0) {
    break;
  }
  for (const userId of userIds) {
    await dbStore.syncOutbox.enqueue(userId, "follow-reconcile", { reason });
  }
  await drainOutbox(SCRIPT_DRAIN_BUDGET_MS);
  userTotal += userIds.length;
  after = userIds.at(-1) ?? null;
  log(`Reconciled follows for ${userTotal} users so far.`);
}

let emailTotal = 0;
for (let after: string | null = null; ;) {
  const emails = await dbStore.newsletterSubscriptions.listDistinctEmails(
    after,
    BATCH_SIZE,
  );
  if (emails.length === 0) {
    break;
  }
  for (const email of emails) {
    await dbStore.syncOutbox.enqueue(email, "newsletter-reconcile", {
      reason,
    });
  }
  await drainOutbox(SCRIPT_DRAIN_BUDGET_MS);
  emailTotal += emails.length;
  after = emails.at(-1) ?? null;
  log(`Reconciled newsletter subscriptions for ${emailTotal} emails so far.`);
}

log(`Done: ${userTotal} users, ${emailTotal} emails.`);
// eslint-disable-next-line unicorn/no-process-exit -- CLI script; the pg pool otherwise holds the event loop open
process.exit(0);
