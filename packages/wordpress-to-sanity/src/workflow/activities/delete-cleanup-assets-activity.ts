import { activityInfo, heartbeat } from "@temporalio/activity";

import { deleteSanityIdsBatched } from "#/sanity/cleanup-target";
import { createSanityMigrationClient } from "#/sanity/sanity-migration-client";
import type {
  DeleteCleanupAssetsInput,
  DeleteCleanupAssetsResult,
} from "#/workflow/cleanup-activity-contracts";
import {
  clearCleanupAssetProgress,
  setCleanupAssetProgress,
} from "#/workflow/cleanup-progress-store";

export async function deleteCleanupAssetsActivity(
  input: DeleteCleanupAssetsInput,
): Promise<DeleteCleanupAssetsResult> {
  const client = createSanityMigrationClient();
  const cleanupWorkflowId =
    activityInfo().workflowExecution?.workflowId ?? "cleanup-unknown";

  setCleanupAssetProgress(cleanupWorkflowId, {
    current: 0,
    total: input.assetIds.length,
  });

  try {
    await deleteSanityIdsBatched(
      client,
      input.assetIds,
      input.dryRun,
      undefined,
      (deleted, total) => {
        setCleanupAssetProgress(cleanupWorkflowId, { current: deleted, total });
        heartbeat({
          phase: "deleting-assets",
          deleted,
          total,
          dryRun: input.dryRun,
        });
      },
    );
  } finally {
    clearCleanupAssetProgress(cleanupWorkflowId);
  }

  heartbeat({
    phase: "assets-deleted",
    assetCount: input.assetIds.length,
    dryRun: input.dryRun,
  });
  return { assetCount: input.assetIds.length };
}
