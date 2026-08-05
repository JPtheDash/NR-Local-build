import { and, asc, eq, gt, sql } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import { newsletterSubscriptions, syncOutbox } from "@/lib/db/schema";
import { assertOutboxPayload } from "@/lib/follows/outbox-kinds";

export type SetNewsletterSubscriptionInput = {
  email: string;
  newsletterId: string;
  subscribed: boolean;
  userId: string | null;
  anonymousId: string | null;
};

export type NewsletterSubscriptionRow = {
  newsletterId: string;
  subscribed: boolean;
  userId: string | null;
  anonymousId: string | null;
};

/** Emails are lowercased/trimmed at every boundary — the table key demands it. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** The newsletter_subscriptions slice of the application store (see dbStore). */
export const newsletterSubscriptionsStore = {
  async set(input: SetNewsletterSubscriptionInput): Promise<void> {
    const email = normalizeEmail(input.email);
    const payload = assertOutboxPayload("newsletter", {
      newsletterId: input.newsletterId,
      active: input.subscribed,
      userId: input.userId,
      anonymousId: input.anonymousId,
    });
    await getDb().transaction(async (tx) => {
      await tx
        .insert(newsletterSubscriptions)
        .values({
          email,
          newsletterId: input.newsletterId,
          subscribed: input.subscribed,
          userId: input.userId,
          anonymousId: input.anonymousId,
        })
        .onConflictDoUpdate({
          target: [
            newsletterSubscriptions.email,
            newsletterSubscriptions.newsletterId,
          ],
          set: {
            subscribed: input.subscribed,
            // A later anonymous action must not erase a known identity.
            userId: sql`coalesce(excluded.user_id, ${newsletterSubscriptions.userId})`,
            anonymousId: sql`coalesce(excluded.anonymous_id, ${newsletterSubscriptions.anonymousId})`,
            updatedAt: sql`now()`,
          },
        });
      await tx
        .insert(syncOutbox)
        .values({ subject: email, kind: "newsletter", payload });
    });
  },

  // Customer.io email-link unsubscribes. Returns false when no row matched
  // (nothing changed, nothing to fan out).
  async unsubscribeFromWebhook(input: {
    email: string;
    newsletterId: string;
  }): Promise<boolean> {
    const email = normalizeEmail(input.email);
    return getDb().transaction(async (tx) => {
      const updated = await tx
        .update(newsletterSubscriptions)
        .set({ subscribed: false, updatedAt: sql`now()` })
        .where(
          and(
            eq(newsletterSubscriptions.email, email),
            eq(newsletterSubscriptions.newsletterId, input.newsletterId),
          ),
        )
        .returning({
          userId: newsletterSubscriptions.userId,
          anonymousId: newsletterSubscriptions.anonymousId,
        });
      const row = updated[0];
      if (row == null) {
        return false;
      }
      const payload = assertOutboxPayload("newsletter", {
        newsletterId: input.newsletterId,
        active: false,
        userId: row.userId,
        anonymousId: row.anonymousId,
      });
      await tx
        .insert(syncOutbox)
        .values({ subject: email, kind: "newsletter", payload });
      return true;
    });
  },

  // Moves an address's live subscriptions to a new address when an account's
  // primary email changes (product decision 2026-08-03: subscriptions follow
  // the person; the projector merges the Customer.io people at the same
  // time). Only subscribed rows move — copying an unsubscribe tombstone onto
  // an address that never touched that newsletter would fabricate an explicit
  // false. Rows already on the new address win conflicts. The old address's
  // rows are all deleted rather than tombstoned: any surviving row would
  // recreate the old email's Customer.io person on a later address-scoped
  // sync, undoing the merge. Each row that actually moved enqueues for the
  // new address so its person picks up the explicit true.
  async migrateAddress(
    fromEmailInput: string,
    toEmailInput: string,
  ): Promise<void> {
    const fromEmail = normalizeEmail(fromEmailInput);
    const toEmail = normalizeEmail(toEmailInput);
    if (fromEmail === toEmail) {
      return;
    }
    await getDb().transaction(async (tx) => {
      const oldRows = await tx
        .select({
          newsletterId: newsletterSubscriptions.newsletterId,
          subscribed: newsletterSubscriptions.subscribed,
          userId: newsletterSubscriptions.userId,
          anonymousId: newsletterSubscriptions.anonymousId,
        })
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, fromEmail));
      if (oldRows.length === 0) {
        return;
      }

      const live = oldRows.filter((row) => row.subscribed);
      if (live.length > 0) {
        const moved = await tx
          .insert(newsletterSubscriptions)
          .values(
            live.map((row) => ({
              email: toEmail,
              newsletterId: row.newsletterId,
              subscribed: true,
              userId: row.userId,
              anonymousId: row.anonymousId,
            })),
          )
          .onConflictDoNothing({
            target: [
              newsletterSubscriptions.email,
              newsletterSubscriptions.newsletterId,
            ],
          })
          .returning({
            newsletterId: newsletterSubscriptions.newsletterId,
            userId: newsletterSubscriptions.userId,
            anonymousId: newsletterSubscriptions.anonymousId,
          });
        if (moved.length > 0) {
          await tx.insert(syncOutbox).values(
            moved.map((row) => ({
              subject: toEmail,
              kind: "newsletter",
              payload: assertOutboxPayload("newsletter", {
                newsletterId: row.newsletterId,
                active: true,
                userId: row.userId,
                anonymousId: row.anonymousId,
              }),
            })),
          );
        }
      }

      await tx
        .delete(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, fromEmail));
    });
  },

  async listByEmail(email: string): Promise<NewsletterSubscriptionRow[]> {
    return getDb()
      .select({
        newsletterId: newsletterSubscriptions.newsletterId,
        subscribed: newsletterSubscriptions.subscribed,
        userId: newsletterSubscriptions.userId,
        anonymousId: newsletterSubscriptions.anonymousId,
      })
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.email, normalizeEmail(email)));
  },

  // Active subscriptions across every row bearing an identity, regardless
  // of email — Recombee follow-sets are identity-keyed, not email-keyed.
  async activeNewsletterIdsForUser(userId: string): Promise<string[]> {
    const rows = await getDb()
      .selectDistinct({ newsletterId: newsletterSubscriptions.newsletterId })
      .from(newsletterSubscriptions)
      .where(
        and(
          eq(newsletterSubscriptions.userId, userId),
          eq(newsletterSubscriptions.subscribed, true),
        ),
      );
    return rows.map((row) => row.newsletterId);
  },

  // Keyset batch enumeration for the ops reconcile script.
  async listDistinctEmails(
    afterEmail: string | null,
    limit: number,
  ): Promise<string[]> {
    const rows = await getDb()
      .selectDistinct({ email: newsletterSubscriptions.email })
      .from(newsletterSubscriptions)
      .where(
        afterEmail == null
          ? undefined
          : gt(newsletterSubscriptions.email, afterEmail),
      )
      .orderBy(asc(newsletterSubscriptions.email))
      .limit(limit);
    return rows.map((row) => row.email);
  },

  async activeNewsletterIdsForAnonymousId(
    anonymousId: string,
  ): Promise<string[]> {
    const rows = await getDb()
      .selectDistinct({ newsletterId: newsletterSubscriptions.newsletterId })
      .from(newsletterSubscriptions)
      .where(
        and(
          eq(newsletterSubscriptions.anonymousId, anonymousId),
          eq(newsletterSubscriptions.subscribed, true),
        ),
      );
    return rows.map((row) => row.newsletterId);
  },
};
