import { getAppUrl } from "@/lib/app-url";
import type { CheckoutSessionClaims } from "@/lib/checkout-session";
import { dbStore } from "@/lib/db/store";
import { sendPdfBundleDownloadEmail } from "@/lib/email";
import { pdfBundleDownloadPath } from "@/lib/pdf-bundle/constants";
import { addBundlePurchases } from "@/lib/recombee/add-bundle-purchases";

/**
 * Post-charge pdf bundle fulfillment: finalizes the bundle row, emails the
 * download link, and reports the purchase to Recombee. Every step is
 * best-effort — the card has already been charged, so failures are logged and
 * left to the webhook backstop or a support path, never surfaced as a failed
 * purchase.
 */
export async function applyPdfPurchaseSuccess(input: {
  clerkUserId: string;
  claims: Extract<CheckoutSessionClaims, { kind: "pdf" }>;
  invoiceId: string | null;
  invoiceClosedAt: Date | null;
  actorEmail: string;
}): Promise<string | undefined> {
  const { clerkUserId, claims, invoiceId, actorEmail, invoiceClosedAt } = input;
  const { pdfBundleId, pdfArticleIds } = claims;

  if (pdfBundleId == null) {
    // eslint-disable-next-line no-console
    console.error("PDF purchase session is missing its pinned bundle", {
      sid: claims.sid,
      clerkUserId,
    });
    return undefined;
  }

  const purchasedAt =
    invoiceClosedAt?.toISOString() ?? new Date().toISOString();

  try {
    await dbStore.pdfBundles.finalize({
      bundleId: pdfBundleId,
      clerkUserId,
      articleIds: pdfArticleIds,
      recommId: claims.recommId ?? null,
      // The rare purchase response without an invoice id still needs a stable
      // dedupe key the webhook backstop can never collide with.
      invoiceId: invoiceId ?? `session:${claims.sid}`,
      purchasedAt,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("finalizeBundle failed after successful purchase", {
      bundleId: pdfBundleId,
      clerkUserId,
      invoiceId,
      error,
    });
  }

  try {
    sendPdfBundleDownloadEmail({
      recipientEmail: actorEmail,
      downloadUrl: `${getAppUrl()}${pdfBundleDownloadPath(pdfBundleId)}`,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("PDF bundle download email send failed", {
      bundleId: pdfBundleId,
      clerkUserId,
      error,
    });
  }

  try {
    await addBundlePurchases({
      userId: clerkUserId,
      articleIds: pdfArticleIds,
      recommId: claims.recommId ?? null,
      timestamp: purchasedAt,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Recombee bundle purchase feedback failed", {
      bundleId: pdfBundleId,
      clerkUserId,
      error,
    });
  }

  return pdfBundleId;
}
