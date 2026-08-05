import { heartbeat } from "@temporalio/activity";

import { computeChunkCount } from "#/workflow/chunk-plan";
import { cleanupPlanForDocumentType } from "#/sanity/schema-cleanup-plan";
import { countCleanupDocuments } from "#/sanity/cleanup-target";
import { createSanityMigrationClient } from "#/sanity/sanity-migration-client";
import type {
  PlanCleanupChunksInput,
  PlanCleanupChunksResult,
} from "#/workflow/cleanup-activity-contracts";
import { getWorkflowTarget } from "#/workflow/targets";

export async function planCleanupChunksActivity(
  input: PlanCleanupChunksInput,
): Promise<PlanCleanupChunksResult> {
  const migration = getWorkflowTarget(input.target);
  if (migration.documentType === undefined) {
    throw new Error(
      `Target "${input.target}" has no documentType defined for cleanup`,
    );
  }
  const plan = cleanupPlanForDocumentType(migration.documentType);
  const client = createSanityMigrationClient();
  const totalCount = await countCleanupDocuments(client, plan, input.limit);
  const chunkCount = computeChunkCount(totalCount, input.batchSize);
  heartbeat({
    phase: "planned",
    target: input.target,
    totalCount,
    chunkCount,
    documentType: plan.documentType,
  });
  return { plan, totalCount, chunkCount };
}
