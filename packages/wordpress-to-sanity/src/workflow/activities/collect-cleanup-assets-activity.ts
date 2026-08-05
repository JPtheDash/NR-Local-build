import { heartbeat } from "@temporalio/activity";

import { collectCleanupAssetIds } from "#/sanity/cleanup-target";
import { createSanityMigrationClient } from "#/sanity/sanity-migration-client";
import { cleanupPlanForDocumentType } from "#/sanity/schema-cleanup-plan";
import type {
  CollectCleanupAssetsInput,
  CollectCleanupAssetsResult,
} from "#/workflow/cleanup-activity-contracts";
import { getWorkflowTarget } from "#/workflow/targets";

export async function collectCleanupAssetsActivity(
  input: CollectCleanupAssetsInput,
): Promise<CollectCleanupAssetsResult> {
  const migration = getWorkflowTarget(input.target);
  if (migration.documentType === undefined) {
    throw new Error(
      `Target "${input.target}" has no documentType defined for cleanup`,
    );
  }
  const plan = cleanupPlanForDocumentType(migration.documentType);
  const client = createSanityMigrationClient();
  const assetIds = await collectCleanupAssetIds({
    client,
    plan,
    includeWpUploadAssets: true,
  });
  heartbeat({
    phase: "assets-collected",
    target: input.target,
    assetCount: assetIds.size,
  });
  return {
    assetIds: [...assetIds],
    assetCount: assetIds.size,
  };
}
