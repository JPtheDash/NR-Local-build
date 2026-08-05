import { eq, sql } from "drizzle-orm";

import type { DbTx } from "@/lib/db/db";
import { destinationSyncState } from "@/lib/db/schema";

/** The destination_sync_state slice of the application store (see dbStore). */
export const destinationSyncStateStore = {
  async watermarksForSubject(
    tx: DbTx,
    subject: string,
  ): Promise<Map<string, number>> {
    const rows = await tx
      .select({
        destination: destinationSyncState.destination,
        lastOutboxId: destinationSyncState.lastOutboxId,
      })
      .from(destinationSyncState)
      .where(eq(destinationSyncState.subject, subject));
    return new Map(rows.map((row) => [row.destination, row.lastOutboxId]));
  },

  async upsert(
    tx: DbTx,
    subject: string,
    destination: string,
    lastOutboxId: number,
  ): Promise<void> {
    await tx
      .insert(destinationSyncState)
      .values({ subject, destination, lastOutboxId })
      .onConflictDoUpdate({
        target: [
          destinationSyncState.subject,
          destinationSyncState.destination,
        ],
        set: { lastOutboxId, syncedAt: sql`now()` },
        // Watermarks only move forward.
        setWhere: sql`${destinationSyncState.lastOutboxId} < ${lastOutboxId}`,
      });
  },
};
