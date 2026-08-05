import { and, eq } from "drizzle-orm";

import { getDb } from "@/lib/db/db";
import { pdfBundles } from "@/lib/db/schema";

export type PdfBundleRecord = {
  bundleId: string;
  clerkUserId: string;
  articleIds: string[];
  recommId: string | null;
  invoiceId: string;
  purchasedAt: string;
};

export type PendingPdfBundle = Omit<
  PdfBundleRecord,
  "invoiceId" | "purchasedAt"
> & { createdAt: string };

function isUniqueViolation(error: unknown): boolean {
  if (error instanceof Error && "code" in error && error.code === "23505") {
    return true;
  }
  // Drizzle wraps driver errors in DrizzleQueryError with the pg error as cause.
  return error instanceof Error && isUniqueViolation(error.cause);
}

/** The pdf_bundles slice of the application store (see dbStore). */
export const pdfBundlesStore = {
  // Written at checkout-session creation so the webhook backstop can recover
  // the bundle contents when the synchronous fulfillment path never ran.
  async putPending(pending: PendingPdfBundle): Promise<void> {
    await getDb()
      .insert(pdfBundles)
      .values({
        bundleId: pending.bundleId,
        clerkUserId: pending.clerkUserId,
        articleIds: pending.articleIds,
        recommId: pending.recommId,
        status: "pending",
        createdAt: new Date(pending.createdAt),
      })
      .onConflictDoNothing({ target: pdfBundles.bundleId });
  },

  async getPendingById(bundleId: string): Promise<PendingPdfBundle | null> {
    const rows = await getDb()
      .select({
        bundleId: pdfBundles.bundleId,
        clerkUserId: pdfBundles.clerkUserId,
        articleIds: pdfBundles.articleIds,
        recommId: pdfBundles.recommId,
        createdAt: pdfBundles.createdAt,
      })
      .from(pdfBundles)
      .where(
        and(
          eq(pdfBundles.bundleId, bundleId),
          eq(pdfBundles.status, "pending"),
        ),
      )
      .limit(1);

    const row = rows[0];
    if (row == null) {
      return null;
    }

    return {
      bundleId: row.bundleId,
      clerkUserId: row.clerkUserId,
      articleIds: row.articleIds,
      recommId: row.recommId,
      createdAt: row.createdAt.toISOString(),
    };
  },

  // Returns false when the invoice was already fulfilled (dedupe between the
  // subscribe path and the webhook backstop).
  async finalize(record: PdfBundleRecord): Promise<boolean> {
    try {
      // The bundle row usually exists as 'pending'; the insert branch covers
      // a failed pending write. The status guard makes re-finalizing the
      // same bundle a no-op, and the partial unique index on invoice_id
      // blocks a second bundle claiming the same invoice.
      const written = await getDb()
        .insert(pdfBundles)
        .values({
          bundleId: record.bundleId,
          clerkUserId: record.clerkUserId,
          articleIds: record.articleIds,
          recommId: record.recommId,
          status: "fulfilled",
          invoiceId: record.invoiceId,
          purchasedAt: new Date(record.purchasedAt),
        })
        .onConflictDoUpdate({
          target: pdfBundles.bundleId,
          set: {
            status: "fulfilled",
            articleIds: record.articleIds,
            recommId: record.recommId,
            invoiceId: record.invoiceId,
            purchasedAt: new Date(record.purchasedAt),
          },
          setWhere: eq(pdfBundles.status, "pending"),
        })
        .returning({ bundleId: pdfBundles.bundleId });
      return written.length > 0;
    } catch (error: unknown) {
      if (isUniqueViolation(error)) {
        return false;
      }
      throw error;
    }
  },

  async isInvoiceFulfilled(invoiceId: string): Promise<boolean> {
    const rows = await getDb()
      .select({ bundleId: pdfBundles.bundleId })
      .from(pdfBundles)
      .where(
        and(
          eq(pdfBundles.invoiceId, invoiceId),
          eq(pdfBundles.status, "fulfilled"),
        ),
      )
      .limit(1);
    return rows.length > 0;
  },

  async get(bundleId: string): Promise<PdfBundleRecord | null> {
    // Only fulfilled rows entitle a download; a pending row is not a purchase.
    const rows = await getDb()
      .select({
        bundleId: pdfBundles.bundleId,
        clerkUserId: pdfBundles.clerkUserId,
        articleIds: pdfBundles.articleIds,
        recommId: pdfBundles.recommId,
        invoiceId: pdfBundles.invoiceId,
        purchasedAt: pdfBundles.purchasedAt,
      })
      .from(pdfBundles)
      .where(
        and(
          eq(pdfBundles.bundleId, bundleId),
          eq(pdfBundles.status, "fulfilled"),
        ),
      )
      .limit(1);

    const row = rows[0];
    if (row?.invoiceId == null || row.purchasedAt == null) {
      return null;
    }

    return {
      bundleId: row.bundleId,
      clerkUserId: row.clerkUserId,
      articleIds: row.articleIds,
      recommId: row.recommId,
      invoiceId: row.invoiceId,
      purchasedAt: row.purchasedAt.toISOString(),
    };
  },

  // The generated PDF, stored on the fulfilled bundle row so a download only
  // pays the render cost once. Reads/writes ignore non-fulfilled rows.
  async readPdf(bundleId: string): Promise<Buffer | null> {
    const rows = await getDb()
      .select({ pdf: pdfBundles.pdf })
      .from(pdfBundles)
      .where(
        and(
          eq(pdfBundles.bundleId, bundleId),
          eq(pdfBundles.status, "fulfilled"),
        ),
      )
      .limit(1);
    return rows[0]?.pdf ?? null;
  },

  async writePdf(bundleId: string, pdf: Buffer): Promise<void> {
    await getDb()
      .update(pdfBundles)
      .set({ pdf })
      .where(
        and(
          eq(pdfBundles.bundleId, bundleId),
          eq(pdfBundles.status, "fulfilled"),
        ),
      );
  },
};
