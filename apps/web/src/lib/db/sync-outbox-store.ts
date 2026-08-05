import { asc, inArray, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import type { DbTx } from "@/lib/db/db";
import { syncOutbox } from "@/lib/db/schema";
import { assertOutboxPayload } from "@/lib/follows/outbox-kinds";
import type { OutboxRow } from "@/lib/follows/outbox-kinds";

/** The sync_outbox slice of the application store (see dbStore). */
export const syncOutboxStore = {
  // Ops-only entry point (reconcile script); mutations enqueue through the
  // state-writing methods above so state and backlog commit atomically.
  async enqueue(
    subject: string,
    kind: string,
    payloadInput: unknown,
  ): Promise<void> {
    const payload = assertOutboxPayload(kind, payloadInput);
    await getDb().insert(syncOutbox).values({ subject, kind, payload });
  },

  // The held transaction IS the claim: rows stay locked until COMMIT, and a
  // crashed drain releases them instantly on connection drop.
  async claim(tx: DbTx, limit: number): Promise<OutboxRow[]> {
    return tx
      .select()
      .from(syncOutbox)
      .orderBy(asc(syncOutbox.id))
      .limit(limit)
      .for("update", { skipLocked: true });
  },

  async deleteRows(tx: DbTx, ids: number[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    await tx.delete(syncOutbox).where(inArray(syncOutbox.id, ids));
  },

  // Serializes pushes per subject across concurrent drains; released at
  // COMMIT with the claim transaction.
  async tryAdvisoryXactLock(tx: DbTx, subject: string): Promise<boolean> {
    const result = await tx.execute(
      sql`SELECT pg_try_advisory_xact_lock(hashtext(${subject})) AS locked`,
    );
    return result.rows[0]?.locked === true;
  },
};
