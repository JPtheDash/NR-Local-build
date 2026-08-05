import { heartbeat } from "@temporalio/activity";

import type { WpExtractItem } from "#/db/wp-extract-output";
import { resolveChunkNdjsonPath } from "#/etl/chunk-ndjson-path";
import { writeNdjsonDocumentsToFile } from "#/etl/serialize-ndjson-to-file";
import { transformExtractItems } from "#/etl/transform-extract-items";
import { streamTransformChunk } from "#/etl/stream-transform-chunk";
import type { SanityDocumentLike } from "@sanity/types";
import {
  clearChunkHandoff,
  getExtractedItems,
} from "#/workflow/chunk-pipeline-handoff";
import { getCurrentChunkHandoffWorkflowId } from "#/workflow/chunk-handoff-workflow-id";
import { buildChunkPlan } from "#/workflow/chunk-plan";
import type {
  TransformChunkInput,
  TransformChunkResult,
} from "#/workflow/activity-contracts";
import { buildTransformChunkPayload } from "#/workflow/transform-chunk-payload";
import { getWorkflowTarget } from "#/workflow/targets";

function transformChunkResult(
  input: TransformChunkInput,
  postType: string,
  itemCount: number,
  transformNdjsonPath: string,
  previewItems: readonly SanityDocumentLike[],
): TransformChunkResult {
  return {
    chunkIndex: input.chunkIndex,
    itemCount,
    transformNdjsonPath,
    transform: buildTransformChunkPayload({
      postType,
      totalItemCount: itemCount,
      previewItems,
    }),
  };
}

function chunkPlanFromInput(input: TransformChunkInput) {
  return buildChunkPlan({
    chunkIndex: input.chunkIndex,
    batchSize: input.batchSize,
    totalCount: input.totalCount,
    idMin: input.idMin,
    idMax: input.idMax,
  });
}

async function transformFromHandoff(
  input: TransformChunkInput,
  transformFn: (item: WpExtractItem) => SanityDocumentLike | null | undefined,
): Promise<TransformChunkResult> {
  const handoffWorkflowId = getCurrentChunkHandoffWorkflowId();
  const extractItems = getExtractedItems(handoffWorkflowId);

  if (input.itemCount === 0 || extractItems.length === 0) {
    return transformChunkResult(input, input.postType, 0, "", []);
  }

  try {
    const { documents, previewItems } = transformExtractItems(
      extractItems,
      transformFn,
    );

    const chunk = chunkPlanFromInput(input);
    const transformNdjsonPath = resolveChunkNdjsonPath(
      input.target,
      chunk,
      "transforms",
      ".final.ndjson",
    );

    if (documents.length > 0) {
      await writeNdjsonDocumentsToFile(transformNdjsonPath, documents);
    }

    heartbeat({
      target: input.target,
      chunkIndex: input.chunkIndex,
      itemCount: documents.length,
      inMemory: true,
      phase: "transform",
    });

    return transformChunkResult(
      input,
      input.postType,
      documents.length,
      documents.length > 0 ? transformNdjsonPath : "",
      previewItems,
    );
  } finally {
    clearChunkHandoff(handoffWorkflowId);
  }
}

export async function transformChunkActivity(
  input: TransformChunkInput,
): Promise<TransformChunkResult> {
  const transformFn = getWorkflowTarget(input.target).transform;
  if (transformFn === undefined) {
    throw new Error(
      `transformChunkActivity called for target "${input.target}" without transform()`,
    );
  }

  const { postType } = input;

  if (input.itemCount === 0) {
    return transformChunkResult(input, postType, 0, "", []);
  }

  if (!input.persistPipelineData && input.rawExtractNdjsonPath.length === 0) {
    return transformFromHandoff(input, transformFn);
  }

  if (input.rawExtractNdjsonPath.length === 0) {
    return transformChunkResult(input, postType, 0, "", []);
  }

  const streamed = await streamTransformChunk({
    target: input.target,
    chunk: chunkPlanFromInput(input),
    rawExtractNdjsonPath: input.rawExtractNdjsonPath,
    transform: transformFn,
    postType,
    heartbeat: (details) => heartbeat({ ...details, phase: "transform" }),
  });

  heartbeat({
    target: input.target,
    chunkIndex: input.chunkIndex,
    itemCount: streamed.itemCount,
    transformNdjsonPath: streamed.transformNdjsonPath,
    persistPipelineData: input.persistPipelineData,
  });

  return transformChunkResult(
    input,
    streamed.postType,
    streamed.itemCount,
    streamed.transformNdjsonPath,
    streamed.previewItems,
  );
}
