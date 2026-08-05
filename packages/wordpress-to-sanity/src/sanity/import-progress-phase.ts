/** Steps from `@sanity/import` that upload document records (before assets). */
const DOCUMENT_IMPORT_STEPS = new Set([
  "Reading/validating data file",
  "Validating asset documents",
  "Importing documents",
]);

export function isSanityDocumentImportStep(step: string): boolean {
  return DOCUMENT_IMPORT_STEPS.has(step);
}

/** Scale batch-level `@sanity/import` progress to an item count for one chunk. */
export function scaleChunkImportItemProgress(
  progress: { current: number; total: number },
  itemCount: number,
): number {
  if (progress.total <= 0 || itemCount <= 0) {
    return 0;
  }
  const ratio = Math.min(progress.current / progress.total, 1);
  return Math.round(ratio * itemCount);
}
