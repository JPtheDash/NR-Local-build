import { createHash } from "node:crypto";

import { after } from "next/server";

import { dbStore } from "@/lib/db/store";
import type { EnqueueMessageInput } from "@/lib/db/store";
import { drainBudgetMs } from "@/lib/follows/drain-outbox";
import { drainMessageInbox } from "@/lib/message-inbox/drain";

// For producers outside a request scope (scripts, jobs) where after() is
// unavailable; rows enqueued this way wait for the cron backstop.
export async function enqueueMessage(
  input: EnqueueMessageInput,
): Promise<void> {
  await dbStore.messageInbox.enqueue(input);
}

// The default for request handlers: enqueue, then wake the drain once the
// response has been sent. Pass the route's exported maxDuration.
export async function enqueueMessageAndWake(
  input: EnqueueMessageInput,
  maxDurationSeconds: number,
): Promise<void> {
  await enqueueMessage(input);
  after(() => drainMessageInbox(drainBudgetMs(maxDurationSeconds)));
}

// Fallback message id for sources without a native delivery id: two byte-
// identical deliveries collapse to the same row, which is the correct
// dedupe behavior for a replayed webhook.
export function sha256MessageId(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}
