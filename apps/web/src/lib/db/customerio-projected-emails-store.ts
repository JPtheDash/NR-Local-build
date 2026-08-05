import { eq, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import { customerioProjectedEmails } from "@/lib/db/schema";

/** The customerio-projected-emails slice of the application store (see dbStore). */
export const customerioProjectedEmailsStore = {
  // The (normalized) email this user's Customer.io person was last projected
  // under; null until the first successful projection records one.
  async get(userId: string): Promise<string | null> {
    const rows = await getDb()
      .select({ email: customerioProjectedEmails.email })
      .from(customerioProjectedEmails)
      .where(eq(customerioProjectedEmails.userId, userId));
    return rows[0]?.email ?? null;
  },

  // Recorded by the projector only after a projection fully succeeded, so a
  // failed sweep re-runs the (idempotent) old-person cleanup on retry.
  async set(userId: string, email: string): Promise<void> {
    await getDb()
      .insert(customerioProjectedEmails)
      .values({ userId, email })
      .onConflictDoUpdate({
        target: customerioProjectedEmails.userId,
        set: { email, updatedAt: sql`now()` },
      });
  },
};
