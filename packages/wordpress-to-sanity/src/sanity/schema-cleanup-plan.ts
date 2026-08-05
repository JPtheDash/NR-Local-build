export type CleanupPlan = {
  documentType: string;
  /**
   * Optional image-field dot-paths. Cleanup does not need them: referenced image
   * assets are found at runtime via GROQ `references()` (see `collectCleanupAssetIds`).
   * Kept only for callers that want to collect assets directly from fetched docs.
   */
  imageFieldPaths?: readonly string[];
};

/**
 * Build a cleanup plan from a target's document type. Cleanup needs nothing more:
 * the document type drives both the delete query and `references()`-based image
 * asset discovery, so no live schema or extracted manifest is read.
 */
export function cleanupPlanForDocumentType(documentType: string): CleanupPlan {
  return { documentType };
}
