import {
  ApplicationFailure,
  defineQuery,
  executeChild,
  proxyActivities,
  setHandler,
} from "@temporalio/workflow";

import type { EtlPipelineStage } from "#/etl/pipeline-messages";

import type {
  ChunkBoundary,
  ChunkExtractStartCursor,
  ExtractChunkInput,
  ExtractChunkResult,
  LoadChunkInput,
  LoadChunkResult,
  PlanChunkBoundaryInput,
  PlanChunkBoundaryResult,
  PlanChunksInput,
  PlanChunksResult,
  TransformChunkInput,
  TransformChunkResult,
} from "#/workflow/activity-contracts";
import type { CleanupDeleteFailure } from "#/sanity/cleanup-target";
import type {
  CleanupChunkInput,
  CleanupChunkResult,
  CollectCleanupAssetsInput,
  CollectCleanupAssetsResult,
  DeleteCleanupAssetsInput,
  DeleteCleanupAssetsResult,
  PlanCleanupChunksInput,
  PlanCleanupChunksResult,
} from "#/workflow/cleanup-activity-contracts";
import type { ExtractChunkPayload } from "#/workflow/extract-chunk-payload";
import type { TransformChunkPayload } from "#/workflow/transform-chunk-payload";

type ChunkPipelineActivities = {
  planChunksActivity(input: PlanChunksInput): Promise<PlanChunksResult>;
  planChunkBoundaryActivity(
    input: PlanChunkBoundaryInput,
  ): Promise<PlanChunkBoundaryResult>;
  extractChunkActivity(input: ExtractChunkInput): Promise<ExtractChunkResult>;
  transformChunkActivity(
    input: TransformChunkInput,
  ): Promise<TransformChunkResult>;
  loadChunkActivity(input: LoadChunkInput): Promise<LoadChunkResult>;
};

type CleanupPipelineActivities = {
  planCleanupChunksActivity(
    input: PlanCleanupChunksInput,
  ): Promise<PlanCleanupChunksResult>;
  collectCleanupAssetsActivity(
    input: CollectCleanupAssetsInput,
  ): Promise<CollectCleanupAssetsResult>;
  cleanupChunkActivity(input: CleanupChunkInput): Promise<CleanupChunkResult>;
  deleteCleanupAssetsActivity(
    input: DeleteCleanupAssetsInput,
  ): Promise<DeleteCleanupAssetsResult>;
};

const {
  planChunksActivity,
  planChunkBoundaryActivity,
  extractChunkActivity,
  transformChunkActivity,
  loadChunkActivity,
} = proxyActivities<ChunkPipelineActivities>({
  startToCloseTimeout: "30 minutes",
  heartbeatTimeout: "5 minutes",
  retry: { maximumAttempts: 5 },
});

const {
  planCleanupChunksActivity,
  collectCleanupAssetsActivity,
  cleanupChunkActivity,
  deleteCleanupAssetsActivity,
} = proxyActivities<CleanupPipelineActivities>({
  startToCloseTimeout: "30 minutes",
  heartbeatTimeout: "5 minutes",
  retry: { maximumAttempts: 5 },
});

export type MigrationWorkflowInput = {
  runId: string;
  target: string;
  dryRun: boolean;
  persistPipelineData: boolean;
  batchSize: number;
  maxParallelChunks: number;
  limit?: number;
  postTypes?: readonly string[];
};

export type MigrationWorkflowResult = {
  runId: string;
  target: string;
  dryRun: boolean;
  totalCount: number;
  chunkCount: number;
  completedChunks: number;
  failedChunkIndexes: number[];
  extractedItemCount: number;
  transformedDocCount: number;
  importedDocCount: number;
  imageAssetCount: number;
  skippedAssets: readonly {
    slug: string;
    imageUrl: string;
    message: string;
  }[];
};

export type ChunkWorkflowInput = {
  target: string;
  chunkIndex: number;
  batchSize: number;
  totalCount: number;
  dryRun: boolean;
  persistPipelineData: boolean;
  postTypes?: readonly string[];
  chunkBoundary?: ChunkBoundary;
};

export type ChunkWorkflowResult = {
  chunkIndex: number;
  itemCount: number;
  extract: Omit<ExtractChunkPayload, "items">;
  transform?: Omit<TransformChunkPayload, "items">;
  importedDocCount?: number;
  imageAssetCount?: number;
  skippedAssets?: readonly {
    slug: string;
    imageUrl: string;
    message: string;
  }[];
};

export type MigrationProgress =
  | { phase: "planning" }
  | {
      phase: "chunks";
      chunkCount: number;
      totalCount: number;
      batchSize: number;
    };

export type ChunkPipelineStage = EtlPipelineStage | "done";

export const migrationProgressQuery =
  defineQuery<MigrationProgress>("migrationProgress");

export const chunkPipelineStageQuery =
  defineQuery<ChunkPipelineStage>("chunkPipelineStage");

type ChunkChildOutcome = {
  chunkIndex: number;
  ok: boolean;
  extractedItemCount: number;
  transformedDocCount: number;
  importedDocCount: number;
  imageAssetCount: number;
  skippedAssets: readonly {
    slug: string;
    imageUrl: string;
    message: string;
  }[];
};

// Keeps exactly `parallelism` chunks in flight at all times: as soon as any one
// finishes, the next chunk index is launched immediately rather than waiting for
// the rest of its batch. `Promise.race` over the in-flight set is deterministic
// under Temporal replay because completion order is itself recorded in history.
async function runWithMaxParallelism<T>(
  chunkCount: number,
  parallelism: number,
  runChunk: (chunkIndex: number) => Promise<T>,
): Promise<T[]> {
  const results: T[] = new Array(chunkCount);
  let nextChunkIndex = 0;
  const inFlight = new Map<
    number,
    Promise<{ chunkIndex: number; result: T }>
  >();

  function launchNext(): void {
    if (nextChunkIndex >= chunkCount) return;
    const chunkIndex = nextChunkIndex;
    nextChunkIndex += 1;
    inFlight.set(
      chunkIndex,
      runChunk(chunkIndex).then((result) => ({ chunkIndex, result })),
    );
  }

  for (let i = 0; i < Math.min(parallelism, chunkCount); i += 1) {
    launchNext();
  }

  while (inFlight.size > 0) {
    const { chunkIndex, result } = await Promise.race(inFlight.values());
    inFlight.delete(chunkIndex);
    results[chunkIndex] = result;
    launchNext();
  }

  return results;
}

// Like `runWithMaxParallelism`, but a chunk's boundary is planned just before it
// launches rather than all chunks being planned up front. `planNext` must be
// awaited sequentially (each chunk's keyset cursor depends on the previous
// chunk's), so it only proceeds once a chunk index is about to launch — but it
// is never blocked on that chunk's own execution completing, so a chunk starts
// running the moment its own boundary is ready instead of waiting for every
// chunk in the migration to be planned first.
async function planAndRunWithMaxParallelism<B, T>(
  chunkCount: number,
  parallelism: number,
  planNext: (chunkIndex: number) => Promise<B>,
  runChunk: (chunkIndex: number, planned: B) => Promise<T>,
): Promise<T[]> {
  const results: T[] = new Array(chunkCount);
  const inFlight = new Map<
    number,
    Promise<{ chunkIndex: number; result: T }>
  >();

  async function reapOne(): Promise<void> {
    const { chunkIndex, result } = await Promise.race(inFlight.values());
    inFlight.delete(chunkIndex);
    results[chunkIndex] = result;
  }

  for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex += 1) {
    if (inFlight.size >= parallelism) {
      await reapOne();
    }
    const planned = await planNext(chunkIndex);
    inFlight.set(
      chunkIndex,
      runChunk(chunkIndex, planned).then((result) => ({ chunkIndex, result })),
    );
  }

  while (inFlight.size > 0) {
    await reapOne();
  }

  return results;
}

function childOptionsForChunk(
  input: MigrationWorkflowInput,
  chunkIndex: number,
  totalCount: number,
  chunkBoundary: ChunkBoundary | undefined,
) {
  return {
    workflowId: `migration-import-${input.runId}-chunk-${chunkIndex}`,
    args: [
      {
        target: input.target,
        chunkIndex,
        batchSize: input.batchSize,
        totalCount,
        dryRun: input.dryRun,
        persistPipelineData: input.persistPipelineData,
        chunkBoundary,
        ...(input.postTypes !== undefined
          ? { postTypes: input.postTypes }
          : {}),
      },
    ] satisfies [ChunkWorkflowInput],
  };
}

function chunkCountsFromResult(
  result: ChunkWorkflowResult,
): Pick<
  ChunkChildOutcome,
  | "extractedItemCount"
  | "transformedDocCount"
  | "importedDocCount"
  | "imageAssetCount"
  | "skippedAssets"
> {
  return {
    extractedItemCount: result.itemCount,
    transformedDocCount: result.transform?.totalItemCount ?? result.itemCount,
    importedDocCount: result.importedDocCount ?? 0,
    imageAssetCount: result.imageAssetCount ?? 0,
    skippedAssets: result.skippedAssets ?? [],
  };
}

async function runChunkChild(
  input: MigrationWorkflowInput,
  chunkIndex: number,
  totalCount: number,
  chunkBoundary: ChunkBoundary | undefined,
): Promise<ChunkChildOutcome> {
  try {
    const result = await executeChild(
      chunkMigrationWorkflow,
      childOptionsForChunk(input, chunkIndex, totalCount, chunkBoundary),
    );
    return {
      chunkIndex,
      ok: true,
      ...chunkCountsFromResult(result),
    };
  } catch {
    return {
      chunkIndex,
      ok: false,
      extractedItemCount: 0,
      transformedDocCount: 0,
      importedDocCount: 0,
      imageAssetCount: 0,
      skippedAssets: [],
    };
  }
}

export async function migrationWorkflow(
  input: MigrationWorkflowInput,
): Promise<MigrationWorkflowResult> {
  if (!input.target) {
    throw ApplicationFailure.nonRetryable(
      "target is required",
      "InvalidArgument",
    );
  }
  if (!Number.isInteger(input.batchSize) || input.batchSize < 1) {
    throw ApplicationFailure.nonRetryable(
      "batchSize must be a positive integer",
      "InvalidArgument",
    );
  }
  if (
    !Number.isInteger(input.maxParallelChunks) ||
    input.maxParallelChunks < 1
  ) {
    throw ApplicationFailure.nonRetryable(
      "maxParallelChunks must be a positive integer",
      "InvalidArgument",
    );
  }

  let migrationProgress: MigrationProgress = { phase: "planning" };
  setHandler(migrationProgressQuery, () => migrationProgress);

  const plan: PlanChunksResult = await planChunksActivity({
    target: input.target,
    batchSize: input.batchSize,
    ...(input.limit !== undefined ? { limit: input.limit } : {}),
    ...(input.postTypes !== undefined ? { postTypes: input.postTypes } : {}),
  });

  migrationProgress = {
    phase: "chunks",
    chunkCount: plan.chunkCount,
    totalCount: plan.totalCount,
    batchSize: input.batchSize,
  };

  const parallelism = input.maxParallelChunks;
  let completedChunks = 0;
  let extractedItemCount = 0;
  let transformedDocCount = 0;
  let importedDocCount = 0;
  let imageAssetCount = 0;
  const skippedAssets: {
    slug: string;
    imageUrl: string;
    message: string;
  }[] = [];
  const failed: number[] = [];

  let cursor: ChunkExtractStartCursor | undefined;
  let processedCount = 0;
  const planNextBoundary = async (): Promise<ChunkBoundary | undefined> => {
    const planned = await planChunkBoundaryActivity({
      target: input.target,
      batchSize: input.batchSize,
      cappedTotal: plan.totalCount,
      processedCount,
      cursor,
      ...(input.limit !== undefined ? { limit: input.limit } : {}),
      ...(input.postTypes !== undefined ? { postTypes: input.postTypes } : {}),
    });
    cursor = planned.nextCursor;
    processedCount += planned.itemCount;
    return planned.boundary;
  };

  const outcomes = await planAndRunWithMaxParallelism(
    plan.chunkCount,
    parallelism,
    () => planNextBoundary(),
    (chunkIndex, chunkBoundary) =>
      runChunkChild(input, chunkIndex, plan.totalCount, chunkBoundary),
  );
  for (const outcome of outcomes) {
    if (outcome.ok) {
      completedChunks += 1;
      extractedItemCount += outcome.extractedItemCount;
      transformedDocCount += outcome.transformedDocCount;
      importedDocCount += outcome.importedDocCount;
      imageAssetCount += outcome.imageAssetCount;
      skippedAssets.push(...outcome.skippedAssets);
    } else {
      failed.push(outcome.chunkIndex);
    }
  }

  return {
    runId: input.runId,
    target: input.target,
    dryRun: input.dryRun,
    totalCount: plan.totalCount,
    chunkCount: plan.chunkCount,
    completedChunks,
    failedChunkIndexes: failed.sort((a, b) => a - b),
    extractedItemCount,
    transformedDocCount,
    importedDocCount,
    imageAssetCount,
    skippedAssets,
  };
}

function omitPreviewItems<T extends { items: readonly unknown[] }>(
  payload: T,
): Omit<T, "items"> {
  const { items: _items, ...summary } = payload;
  return summary;
}

// Only a summary (no `items`) crosses back into the parent workflow's history via
// executeChild's result — the full preview payload stays local to this chunk's own
// activity history. Returning `items` here previously meant every chunk embedded up
// to 50 full extracted/transformed documents into the parent's permanent workflow
// history, which exceeds Temporal's history size limit once enough chunks accumulate.
function chunkWorkflowResult(
  extractResult: ExtractChunkResult,
  transformResult?: TransformChunkResult,
  loadResult?: LoadChunkResult,
): ChunkWorkflowResult {
  return {
    chunkIndex: extractResult.chunkIndex,
    itemCount: extractResult.itemCount,
    extract: omitPreviewItems(extractResult.extract),
    ...(transformResult !== undefined
      ? { transform: omitPreviewItems(transformResult.transform) }
      : {}),
    ...(loadResult !== undefined
      ? {
          importedDocCount: loadResult.importedDocCount,
          imageAssetCount: loadResult.imageAssetCount,
          skippedAssets: loadResult.skippedAssets,
        }
      : {}),
  };
}

export async function chunkMigrationWorkflow(
  input: ChunkWorkflowInput,
): Promise<ChunkWorkflowResult> {
  let chunkPipelineStage: ChunkPipelineStage = "extract";
  setHandler(chunkPipelineStageQuery, () => chunkPipelineStage);

  chunkPipelineStage = "extract";
  const extractResult = await extractChunkActivity({
    target: input.target,
    chunkIndex: input.chunkIndex,
    batchSize: input.batchSize,
    totalCount: input.totalCount,
    persistPipelineData: input.persistPipelineData,
    chunkBoundary: input.chunkBoundary,
    ...(input.postTypes !== undefined ? { postTypes: input.postTypes } : {}),
  });

  if (!extractResult.requiresTransform) {
    chunkPipelineStage = "done";
    return chunkWorkflowResult(extractResult);
  }

  chunkPipelineStage = "transform";
  const transformResult = await transformChunkActivity({
    target: input.target,
    chunkIndex: input.chunkIndex,
    batchSize: input.batchSize,
    totalCount: input.totalCount,
    itemCount: extractResult.itemCount,
    idMin: extractResult.idMin,
    idMax: extractResult.idMax,
    rawExtractNdjsonPath: extractResult.rawExtractNdjsonPath,
    postType: extractResult.extract.postType,
    persistPipelineData: input.persistPipelineData,
  });

  chunkPipelineStage = "import";
  const loadResult = await loadChunkActivity({
    target: input.target,
    chunkIndex: input.chunkIndex,
    itemCount: transformResult.itemCount,
    transformNdjsonPath: transformResult.transformNdjsonPath,
    dryRun: input.dryRun,
  });

  chunkPipelineStage = "done";
  return chunkWorkflowResult(extractResult, transformResult, loadResult);
}

export type CleanupWorkflowInput = {
  runId: string;
  target: string;
  dryRun: boolean;
  batchSize: number;
  maxParallelChunks: number;
  limit?: number;
};

export type CleanupWorkflowResult = {
  runId: string;
  target: string;
  dryRun: boolean;
  totalCount: number;
  chunkCount: number;
  completedChunks: number;
  failedChunkIndexes: number[];
  documentCount: number;
  assetCount: number;
  failedDeleteCount: number;
  failedDeleteSamples: CleanupDeleteFailure[];
};

const CLEANUP_FAILURE_SAMPLE_LIMIT = 5;

export type CleanupChunkWorkflowInput = {
  target: string;
  chunkIndex: number;
  batchSize: number;
  totalCount: number;
  globalLimit?: number;
  dryRun: boolean;
};

export type CleanupProgress =
  | { phase: "planning" }
  | {
      phase: "chunks";
      chunkCount: number;
      totalCount: number;
      batchSize: number;
      assetCount: number;
    }
  | { phase: "assets"; assetCount: number };

export type CleanupChunkStage = "documents" | "done";

export const cleanupProgressQuery =
  defineQuery<CleanupProgress>("cleanupProgress");

export const cleanupChunkStageQuery =
  defineQuery<CleanupChunkStage>("cleanupChunkStage");

type CleanupChunkChildOutcome = {
  chunkIndex: number;
  ok: boolean;
  documentCount: number;
  failedDeletes: readonly CleanupDeleteFailure[];
};

function childOptionsForCleanupChunk(
  input: CleanupWorkflowInput,
  chunkIndex: number,
  totalCount: number,
) {
  return {
    workflowId: `migration-cleanup-${input.runId}-chunk-${chunkIndex}`,
    args: [
      {
        target: input.target,
        chunkIndex,
        batchSize: input.batchSize,
        totalCount,
        ...(input.limit !== undefined ? { globalLimit: input.limit } : {}),
        dryRun: input.dryRun,
      },
    ] satisfies [CleanupChunkWorkflowInput],
  };
}

async function runCleanupChunkChild(
  input: CleanupWorkflowInput,
  chunkIndex: number,
  totalCount: number,
): Promise<CleanupChunkChildOutcome> {
  try {
    const result = await executeChild(
      cleanupChunkWorkflow,
      childOptionsForCleanupChunk(input, chunkIndex, totalCount),
    );
    return {
      chunkIndex,
      ok: true,
      documentCount: result.documentCount,
      failedDeletes: result.failedDeletes,
    };
  } catch {
    return {
      chunkIndex,
      ok: false,
      documentCount: 0,
      failedDeletes: [],
    };
  }
}

export async function cleanupWorkflow(
  input: CleanupWorkflowInput,
): Promise<CleanupWorkflowResult> {
  if (!input.target) {
    throw ApplicationFailure.nonRetryable(
      "target is required",
      "InvalidArgument",
    );
  }
  if (!Number.isInteger(input.batchSize) || input.batchSize < 1) {
    throw ApplicationFailure.nonRetryable(
      "batchSize must be a positive integer",
      "InvalidArgument",
    );
  }
  if (
    !Number.isInteger(input.maxParallelChunks) ||
    input.maxParallelChunks < 1
  ) {
    throw ApplicationFailure.nonRetryable(
      "maxParallelChunks must be a positive integer",
      "InvalidArgument",
    );
  }

  let cleanupProgress: CleanupProgress = { phase: "planning" };
  setHandler(cleanupProgressQuery, () => cleanupProgress);

  const plan = await planCleanupChunksActivity({
    target: input.target,
    batchSize: input.batchSize,
    ...(input.limit !== undefined ? { limit: input.limit } : {}),
  });

  const assets = await collectCleanupAssetsActivity({
    target: input.target,
  });

  cleanupProgress = {
    phase: "chunks",
    chunkCount: plan.chunkCount,
    totalCount: plan.totalCount,
    batchSize: input.batchSize,
    assetCount: assets.assetCount,
  };

  const parallelism = input.maxParallelChunks;
  let completedChunks = 0;
  let documentCount = 0;
  let failedDeleteCount = 0;
  const failedDeleteSamples: CleanupDeleteFailure[] = [];
  const failed: number[] = [];

  const outcomes = await runWithMaxParallelism(
    plan.chunkCount,
    parallelism,
    (chunkIndex) => runCleanupChunkChild(input, chunkIndex, plan.totalCount),
  );
  for (const outcome of outcomes) {
    if (outcome.ok) {
      completedChunks += 1;
      documentCount += outcome.documentCount;
    } else {
      failed.push(outcome.chunkIndex);
    }
    failedDeleteCount += outcome.failedDeletes.length;
    for (const failure of outcome.failedDeletes) {
      if (failedDeleteSamples.length < CLEANUP_FAILURE_SAMPLE_LIMIT) {
        failedDeleteSamples.push(failure);
      }
    }
  }

  cleanupProgress = { phase: "assets", assetCount: assets.assetCount };
  await deleteCleanupAssetsActivity({
    assetIds: assets.assetIds,
    dryRun: input.dryRun,
  });

  return {
    runId: input.runId,
    target: input.target,
    dryRun: input.dryRun,
    totalCount: plan.totalCount,
    chunkCount: plan.chunkCount,
    completedChunks,
    failedChunkIndexes: failed.sort((a, b) => a - b),
    documentCount,
    assetCount: assets.assetCount,
    failedDeleteCount,
    failedDeleteSamples,
  };
}

export async function cleanupChunkWorkflow(
  input: CleanupChunkWorkflowInput,
): Promise<CleanupChunkResult> {
  let chunkStage: CleanupChunkStage = "documents";
  setHandler(cleanupChunkStageQuery, () => chunkStage);

  const result = await cleanupChunkActivity({
    target: input.target,
    chunkIndex: input.chunkIndex,
    batchSize: input.batchSize,
    totalCount: input.totalCount,
    ...(input.globalLimit !== undefined
      ? { globalLimit: input.globalLimit }
      : {}),
    dryRun: input.dryRun,
  });

  chunkStage = "done";
  return result;
}
