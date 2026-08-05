import type { ExtractChunkPayload } from "#/workflow/extract-chunk-payload";
import type { TransformChunkPayload } from "#/workflow/transform-chunk-payload";

export type ImportSkippedAsset = {
  slug: string;
  imageUrl: string;
  message: string;
};

export type PlanChunksInput = {
  target: string;
  batchSize: number;
  limit?: number;
  postTypes?: readonly string[];
};

// Carries the exact keyset cursor a chunk's extraction should resume from,
// computed once for every chunk in a single forward pass during planning —
// see `planWpPostChunkBoundaries`/`planWpTermChunkBoundaries`.
export type ChunkExtractStartCursor =
  | { kind: "post"; lastPostId: number; lastOrderValue: string | null }
  | { kind: "term"; lastTermId: number };

export type ChunkBoundary = {
  idMin: number;
  idMax: number;
  startCursor: ChunkExtractStartCursor;
};

export type PlanChunksResult = {
  totalCount: number;
  chunkCount: number;
};

export type PlanChunkBoundaryInput = {
  target: string;
  batchSize: number;
  limit?: number;
  postTypes?: readonly string[];
  cappedTotal: number;
  processedCount: number;
  cursor?: ChunkExtractStartCursor;
};

// `boundary`/`nextCursor` are omitted when the underlying result set ran out of
// rows before reaching this chunk (e.g. rows deleted between planning and now) —
// the workflow treats that the same as an empty chunk.
export type PlanChunkBoundaryResult = {
  boundary?: ChunkBoundary;
  nextCursor?: ChunkExtractStartCursor;
  itemCount: number;
};

export type ExtractChunkInput = {
  target: string;
  chunkIndex: number;
  batchSize: number;
  totalCount: number;
  persistPipelineData: boolean;
  postTypes?: readonly string[];
  chunkBoundary?: ChunkBoundary;
};

export type ExtractChunkResult = {
  chunkIndex: number;
  itemCount: number;
  idMin: number;
  idMax: number;
  rawExtractNdjsonPath: string;
  requiresTransform: boolean;
  extract: ExtractChunkPayload;
};

export type TransformChunkInput = {
  target: string;
  chunkIndex: number;
  batchSize: number;
  totalCount: number;
  itemCount: number;
  idMin: number;
  idMax: number;
  rawExtractNdjsonPath: string;
  postType: string;
  persistPipelineData: boolean;
};

export type TransformChunkResult = {
  chunkIndex: number;
  itemCount: number;
  transformNdjsonPath: string;
  transform: TransformChunkPayload;
};

export type LoadChunkInput = {
  target: string;
  chunkIndex: number;
  itemCount: number;
  transformNdjsonPath: string;
  dryRun: boolean;
};

export type LoadChunkResult = {
  chunkIndex: number;
  itemCount: number;
  importedDocCount: number;
  skippedAssets: readonly ImportSkippedAsset[];
  imageAssetCount: number;
};
