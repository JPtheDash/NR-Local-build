import { heartbeat } from "@temporalio/activity";

import {
  deleteSanityIdsBatched,
  fetchCleanupDocumentChunk,
} from "#/sanity/cleanup-target";
import { createSanityMigrationClient } from "#/sanity/sanity-migration-client";
import { cleanupPlanForDocumentType } from "#/sanity/schema-cleanup-plan";
import type {
  CleanupChunkInput,
  CleanupChunkResult,
} from "#/workflow/cleanup-activity-contracts";
import { getCurrentChunkHandoffWorkflowId } from "#/workflow/chunk-handoff-workflow-id";
import {
  clearCleanupChunkProgress,
  setCleanupChunkProgress,
} from "#/workflow/cleanup-progress-store";
import { getWorkflowTarget } from "#/workflow/targets";

export async function cleanupChunkActivity(
  input: CleanupChunkInput,
): Promise<CleanupChunkResult> {
  const migration = getWorkflowTarget(input.target);
  if (migration.documentType === undefined) {
    throw new Error(
      `Target "${input.target}" has no documentType defined for cleanup`,
    );
  }
  const plan = cleanupPlanForDocumentType(migration.documentType);
  const client = createSanityMigrationClient();
  const offset = input.chunkIndex * input.batchSize;
  const documents = await fetchCleanupDocumentChunk(
    client,
    plan,
    offset,
    input.batchSize,
    input.globalLimit,
  );

  const documentIds = documents
    .map((document) => document._id)
    .filter((id): id is string => typeof id === "string" && id.length > 0);

  const chunkWorkflowId = getCurrentChunkHandoffWorkflowId();

  heartbeat({
    phase: "collected",
    target: input.target,
    chunkIndex: input.chunkIndex,
    documentCount: documentIds.length,
  });

  setCleanupChunkProgress(chunkWorkflowId, {
    current: 0,
    total: documentIds.length,
  });

  let failedDeletes;
  try {
    failedDeletes = await deleteSanityIdsBatched(
      client,
      documentIds,
      input.dryRun,
      undefined,
      (deleted, total) => {
        setCleanupChunkProgress(chunkWorkflowId, { current: deleted, total });
        heartbeat({
          phase: "deleting",
          target: input.target,
          chunkIndex: input.chunkIndex,
          deleted,
          total,
          dryRun: input.dryRun,
        });
      },
    );
  } finally {
    clearCleanupChunkProgress(chunkWorkflowId);
  }

  const deletedCount = documentIds.length - failedDeletes.length;

  heartbeat({
    phase: "deleted",
    target: input.target,
    chunkIndex: input.chunkIndex,
    documentCount: deletedCount,
    dryRun: input.dryRun,
  });

  return {
    chunkIndex: input.chunkIndex,
    documentCount: deletedCount,
    failedDeletes,
  };
}
