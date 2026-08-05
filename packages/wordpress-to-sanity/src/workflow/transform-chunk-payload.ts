import type { SanityDocumentLike } from "@sanity/types";

export const TRANSFORM_PREVIEW_ITEM_COUNT = 50;

export type TransformChunkPayload = {
  referenceNote: string;
  postType: string;
  totalItemCount: number;
  items: readonly SanityDocumentLike[];
};

export function buildTransformChunkPayload(args: {
  postType: string;
  totalItemCount: number;
  previewItems: readonly SanityDocumentLike[];
}): TransformChunkPayload {
  const previewCount = Math.min(
    TRANSFORM_PREVIEW_ITEM_COUNT,
    args.previewItems.length,
    args.totalItemCount,
  );
  return {
    referenceNote: `Showing first ${String(previewCount)} of ${String(args.totalItemCount)} transformed items for reference.`,
    postType: args.postType,
    totalItemCount: args.totalItemCount,
    items: args.previewItems.slice(0, TRANSFORM_PREVIEW_ITEM_COUNT),
  };
}
