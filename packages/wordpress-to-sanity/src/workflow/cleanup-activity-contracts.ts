import type { CleanupDeleteFailure } from "#/sanity/cleanup-target";
import type { CleanupPlan } from "#/sanity/schema-cleanup-plan";

export type PlanCleanupChunksInput = {
  target: string;
  batchSize: number;
  limit?: number;
};

export type PlanCleanupChunksResult = {
  plan: CleanupPlan;
  totalCount: number;
  chunkCount: number;
};

export type CollectCleanupAssetsInput = {
  target: string;
};

export type CollectCleanupAssetsResult = {
  assetIds: readonly string[];
  assetCount: number;
};

export type CleanupChunkInput = {
  target: string;
  chunkIndex: number;
  batchSize: number;
  totalCount: number;
  globalLimit?: number;
  dryRun: boolean;
};

export type CleanupChunkResult = {
  chunkIndex: number;
  documentCount: number;
  failedDeletes: readonly CleanupDeleteFailure[];
};

export type DeleteCleanupAssetsInput = {
  assetIds: readonly string[];
  dryRun: boolean;
};

export type DeleteCleanupAssetsResult = {
  assetCount: number;
};
