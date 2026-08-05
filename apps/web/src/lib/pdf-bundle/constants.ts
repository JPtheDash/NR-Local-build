// The one-time Recurly item that prices every bundle. It must exist and be
// active in Recurly (Catalog → Items) before pdf checkout sessions can be
// created.
export const PDF_BUNDLE_ITEM_CODE = "pdf-article-bundle";

// Charge-level custom field carrying the bundle id on the purchase line item,
// so the paid-invoice webhook can tie the invoice to the exact bundle. The
// field must be defined in Recurly (Admin → Custom Fields → Charge) or
// purchases fail validation.
export const PDF_BUNDLE_ID_CUSTOM_FIELD = "pdf_bundle_id";

// Matches the Recombee request on the preview page so the pinned bundle and
// the preview can never disagree on size.
export const PDF_BUNDLE_ARTICLE_COUNT = 10;

export function pdfBundleDownloadPath(bundleId: string): string {
  return `/api/pdf-bundles/${encodeURIComponent(bundleId)}`;
}
