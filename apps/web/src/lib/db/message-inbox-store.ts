import { and, asc, eq, lt, or, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import type { DbTx } from "@/lib/db/db";
import { messageInbox } from "@/lib/db/schema";

export type MessageInboxRow = {
  id: number;
  source: string;
  messageId: string;
  groupKey: string;
  payload: unknown;
  status: "pending" | "done" | "dead";
  attempts: number;
};

export type EnqueueMessageInput = {
  source: string;
  messageId: string;
  groupKey: string;
  payload: unknown;
};

export const messageInboxStore = {
  // ON CONFLICT DO NOTHING makes redelivery within a source free: the
  // provider's own (source, message_id) pair is the dedupe key.
  async enqueue(input: EnqueueMessageInput): Promise<void> {
    await getDb()
      .insert(messageInbox)
      .values({
        source: input.source,
        messageId: input.messageId,
        groupKey: input.groupKey,
        payload: input.payload,
      })
      .onConflictDoNothing({
        target: [messageInbox.source, messageInbox.messageId],
      });
  },

  // The held transaction IS the claim: rows stay locked until COMMIT, and a
  // crashed drain releases them instantly on connection drop.
  //
  // The NOT EXISTS guard is what makes group ordering hold across sweeps: a
  // row is only claimable when no earlier pending group-mate exists, so a
  // backed-off row blocks later arrivals in its group (dead rows don't —
  // permanent failures fail open). It also means a claim holds at most one
  // row per group: later group rows surface pass by pass as earlier ones
  // resolve.
  async claim(tx: DbTx, limit: number): Promise<MessageInboxRow[]> {
    return tx
      .select({
        id: messageInbox.id,
        source: messageInbox.source,
        messageId: messageInbox.messageId,
        groupKey: messageInbox.groupKey,
        payload: messageInbox.payload,
        status: messageInbox.status,
        attempts: messageInbox.attempts,
      })
      .from(messageInbox)
      .where(
        and(
          eq(messageInbox.status, "pending"),
          sql`${messageInbox.nextAttemptAt} <= now()`,
          sql`NOT EXISTS (
              SELECT 1 FROM users.message_inbox earlier
              WHERE earlier.source = ${messageInbox.source}
                AND earlier.group_key = ${messageInbox.groupKey}
                AND earlier.status = 'pending'
                AND earlier.id < ${messageInbox.id}
            )`,
        ),
      )
      .orderBy(asc(messageInbox.id))
      .limit(limit)
      .for("update", { skipLocked: true });
  },

  async markDone(tx: DbTx, id: number): Promise<void> {
    await tx
      .update(messageInbox)
      .set({ status: "done", processedAt: sql`now()` })
      .where(eq(messageInbox.id, id));
  },

  async markFailed(
    tx: DbTx,
    id: number,
    error: string,
    nextAttemptAt: Date,
  ): Promise<void> {
    await tx
      .update(messageInbox)
      .set({
        attempts: sql`${messageInbox.attempts} + 1`,
        lastError: error,
        nextAttemptAt,
      })
      .where(eq(messageInbox.id, id));
  },

  // `attempts` is only bumped when the caller passes a value: an unknown
  // source or a parse failure never attempted processing, so it stays 0.
  async markDead(
    tx: DbTx,
    id: number,
    error: string,
    attempts?: number,
  ): Promise<void> {
    await tx
      .update(messageInbox)
      .set({
        status: "dead",
        ...(attempts == null ? {} : { attempts }),
        lastError: error,
        processedAt: sql`now()`,
      })
      .where(eq(messageInbox.id, id));
  },

  // Serializes processing per (source, groupKey) across concurrent drains;
  // released at COMMIT with the claim transaction.
  async tryAdvisoryXactLock(
    tx: DbTx,
    source: string,
    groupKey: string,
  ): Promise<boolean> {
    const lockKey = `message:${source}:${groupKey}`;
    const result = await tx.execute(
      sql`SELECT pg_try_advisory_xact_lock(hashtext(${lockKey})) AS locked`,
    );
    return result.rows[0]?.locked === true;
  },

  // Audit trail retention: done rows keep 30 days, dead rows keep 90 for
  // replay/inspection before falling out of the table.
  async prune(): Promise<void> {
    await getDb()
      .delete(messageInbox)
      .where(
        or(
          and(
            eq(messageInbox.status, "done"),
            lt(messageInbox.processedAt, sql`now() - interval '30 days'`),
          ),
          and(
            eq(messageInbox.status, "dead"),
            lt(messageInbox.processedAt, sql`now() - interval '90 days'`),
          ),
        ),
      );
  },
};
