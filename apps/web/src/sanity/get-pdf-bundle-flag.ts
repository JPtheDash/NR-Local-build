import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";

import type { RequestFetchOptions } from "@/sanity/live";
import { getGlobalSettings } from "./get-global-settings";

export type PdfBundleRecommendationsFlag =
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["pdfArticleBundleRecommendations"];

/** Cached Sanity fetch for the pdf bundle recommendations feature flag. */
export async function getPdfBundleFlag({
  perspective,
  stega,
}: RequestFetchOptions): Promise<PdfBundleRecommendationsFlag> {
  const globalSettings = await getGlobalSettings({ perspective, stega });
  return globalSettings?.pdfArticleBundleRecommendations ?? null;
}
