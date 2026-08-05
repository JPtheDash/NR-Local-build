import type { WpExtractItem } from "#/db/wp-extract-output";
import { getSanityDocumentId } from "#/sanity/sanity-import";
import type { SanityDocumentLike } from "@sanity/types";
import { TRANSFORM_PREVIEW_ITEM_COUNT } from "#/workflow/transform-chunk-payload";

export function transformExtractItems<T extends SanityDocumentLike>(
  items: readonly WpExtractItem[],
  transform: (item: WpExtractItem) => T | null | undefined,
): { documents: T[]; previewItems: T[] } {
  const seenDocumentIds = new Set<string>();
  const documents: T[] = [];
  const previewItems: T[] = [];

  for (const item of items) {
    const transformed = transform(item);
    if (transformed === null || transformed === undefined) {
      continue;
    }
    const documentId = getSanityDocumentId(transformed);
    if (documentId !== undefined) {
      if (seenDocumentIds.has(documentId)) {
        continue;
      }
      seenDocumentIds.add(documentId);
    }
    if (previewItems.length < TRANSFORM_PREVIEW_ITEM_COUNT) {
      previewItems.push(transformed);
    }
    documents.push(transformed);
  }

  return { documents, previewItems };
}
