import type { WpExtractItem } from "#/db/wp-extract-output";

export const EXTRACT_PREVIEW_ITEM_COUNT = 50;

export type ExtractChunkPayload = {
  referenceNote: string;
  postType: string;
  totalItemCount: number;
  items: readonly WpExtractItem[];
};

export function buildExtractChunkPayload(args: {
  postType: string;
  totalItemCount: number;
  previewItems: readonly WpExtractItem[];
}): ExtractChunkPayload {
  const previewCount = Math.min(
    EXTRACT_PREVIEW_ITEM_COUNT,
    args.previewItems.length,
    args.totalItemCount,
  );
  return {
    referenceNote: `Showing first ${String(previewCount)} of ${String(args.totalItemCount)} extracted items for reference.`,
    postType: args.postType,
    totalItemCount: args.totalItemCount,
    items: args.previewItems.slice(0, EXTRACT_PREVIEW_ITEM_COUNT),
  };
}
