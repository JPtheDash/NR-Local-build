import { heartbeat, log } from "@temporalio/activity";

import { DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE } from "#/db/readonly-array-chunks";
import { extractLabelFromOptions } from "#/db/wp-extract-terms";
import {
  isTermExtractOptions,
  withPostTypesFilter,
} from "#/etl/extract-options";
import { withMysqlExtractConnection } from "#/etl/mysql-extract-pipeline";
import { streamExtractChunk } from "#/etl/stream-extract-chunk";
import {
  appendExtractedItems,
  clearChunkHandoff,
} from "#/workflow/chunk-pipeline-handoff";
import { getCurrentChunkHandoffWorkflowId } from "#/workflow/chunk-handoff-workflow-id";
import { buildChunkPlan } from "#/workflow/chunk-plan";
import type {
  ExtractChunkInput,
  ExtractChunkResult,
} from "#/workflow/activity-contracts";
import { buildExtractChunkPayload } from "#/workflow/extract-chunk-payload";
import { getWorkflowTarget } from "#/workflow/targets";

function emptyExtractChunkResult(
  input: ExtractChunkInput,
  postType: string,
  requiresTransform: boolean,
): ExtractChunkResult {
  return {
    chunkIndex: input.chunkIndex,
    itemCount: 0,
    idMin: 0,
    idMax: 0,
    rawExtractNdjsonPath: "",
    requiresTransform,
    extract: buildExtractChunkPayload({
      postType,
      totalItemCount: 0,
      previewItems: [],
    }),
  };
}

export async function extractChunkActivity(
  input: ExtractChunkInput,
): Promise<ExtractChunkResult> {
  const target = getWorkflowTarget(input.target);
  const requiresTransform = target.transform !== undefined;
  const rawOptions = target.extract();
  const baseOptions = isTermExtractOptions(rawOptions)
    ? rawOptions
    : withPostTypesFilter(rawOptions, input.postTypes);
  const extractLabel = extractLabelFromOptions(baseOptions, input.target);

  const handoffWorkflowId = getCurrentChunkHandoffWorkflowId();
  if (!input.persistPipelineData && requiresTransform) {
    clearChunkHandoff(handoffWorkflowId);
  }

  // No boundary means planning's forward pass ran out of rows before reaching
  // this chunk index (e.g. rows were deleted between planning and now) — treat
  // it the same as an empty chunk rather than querying for a range that no
  // longer exists.
  if (input.chunkBoundary === undefined) {
    return emptyExtractChunkResult(input, extractLabel, requiresTransform);
  }
  const { chunkBoundary } = input;

  const chunk = buildChunkPlan({
    chunkIndex: input.chunkIndex,
    batchSize: input.batchSize,
    totalCount: input.totalCount,
    idMin: chunkBoundary.idMin,
    idMax: chunkBoundary.idMax,
  });
  const extractOptions = {
    ...baseOptions,
    chunkSize: DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE,
  };
  log.info("Extract chunk started", {
    target: input.target,
    chunkIndex: input.chunkIndex,
    idMin: chunk.idMin,
    idMax: chunk.idMax,
    extractLabel,
  });

  const streamed = await withMysqlExtractConnection((pool) =>
    streamExtractChunk(pool, {
      target: input.target,
      chunk,
      extractOptions,
      startCursor: chunkBoundary.startCursor,
      persistPipelineData: input.persistPipelineData,
      heartbeat: (details) => heartbeat({ ...details, phase: "extract" }),
      ...(!input.persistPipelineData && requiresTransform
        ? {
            onExtractedItems: async (items) => {
              appendExtractedItems(handoffWorkflowId, items);
            },
          }
        : {}),
    }),
  );
  const extract = buildExtractChunkPayload({
    postType: streamed.postType,
    totalItemCount: streamed.itemCount,
    previewItems: streamed.previewItems,
  });

  heartbeat({
    target: input.target,
    chunkIndex: input.chunkIndex,
    itemCount: streamed.itemCount,
    rawExtractNdjsonPath: streamed.rawExtractNdjsonPath,
    requiresTransform,
    persistPipelineData: input.persistPipelineData,
  });

  return {
    chunkIndex: input.chunkIndex,
    itemCount: streamed.itemCount,
    idMin: chunk.idMin,
    idMax: chunk.idMax,
    rawExtractNdjsonPath: streamed.rawExtractNdjsonPath,
    requiresTransform,
    extract,
  };
}
