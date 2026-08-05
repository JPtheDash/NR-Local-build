import { heartbeat } from "@temporalio/activity";

import { importToSanity } from "#/sanity/import-to-sanity";
import type { ImportSkippedAsset } from "#/workflow/activity-contracts";
import type {
  LoadChunkInput,
  LoadChunkResult,
} from "#/workflow/activity-contracts";
import {
  clearChunkImportProgress,
  setChunkImportProgress,
} from "#/workflow/chunk-import-progress-store";
import { getCurrentChunkHandoffWorkflowId } from "#/workflow/chunk-handoff-workflow-id";
import { getWorkflowTarget } from "#/workflow/targets";

/**
 * @sanity/import only reports progress when an individual asset settles, so a
 * single slow/stalled download (common against decades-old third-party image
 * hosts) can go longer than the activity's heartbeat timeout with no progress
 * event in between. Ping on a fixed interval too so a slow-but-alive transfer
 * isn't mistaken for a dead activity.
 */
const HEARTBEAT_INTERVAL_MS = 30_000;

function heartbeatImportSkippedAssets(
  skippedAssets: readonly ImportSkippedAsset[],
): void {
  for (const asset of skippedAssets) {
    heartbeat({
      phase: "import",
      skippedAsset: {
        slug: asset.slug,
        imageUrl: asset.imageUrl,
      },
    });
  }
}

export async function loadChunkActivity(
  input: LoadChunkInput,
): Promise<LoadChunkResult> {
  const chunkWorkflowId = getCurrentChunkHandoffWorkflowId();

  if (input.itemCount === 0 || input.transformNdjsonPath.length === 0) {
    return {
      chunkIndex: input.chunkIndex,
      itemCount: 0,
      importedDocCount: 0,
      skippedAssets: [],
      imageAssetCount: 0,
    };
  }

  setChunkImportProgress(chunkWorkflowId, {
    current: 0,
    total: input.itemCount,
    step: "Reading/validating data file",
  });

  const loadFn = getWorkflowTarget(input.target).load ?? importToSanity;

  let lastProgress: { current: number; total: number; step: string } | null =
    null;
  const heartbeatTimer = setInterval(() => {
    heartbeat({
      target: input.target,
      chunkIndex: input.chunkIndex,
      phase: "import",
      ...lastProgress,
    });
  }, HEARTBEAT_INTERVAL_MS);

  try {
    const { importedDocCount, skippedAssets, imageAssetCount } = await loadFn({
      transformNdjsonPath: input.transformNdjsonPath,
      dryRun: input.dryRun,
      onProgress: (progress) => {
        const current = progress.current ?? 0;
        const total = progress.total ?? input.itemCount;
        lastProgress = { current, total, step: progress.step };
        setChunkImportProgress(chunkWorkflowId, {
          current,
          total,
          step: progress.step,
        });
        heartbeat({
          target: input.target,
          chunkIndex: input.chunkIndex,
          phase: "import",
          ...progress,
          current,
          total,
        });
      },
      onDryRunCount: (documentCount) => {
        setChunkImportProgress(chunkWorkflowId, {
          current: documentCount,
          total: documentCount,
          step: "Importing documents",
        });
        heartbeat({
          target: input.target,
          chunkIndex: input.chunkIndex,
          phase: "import",
          dryRun: true,
          documentCount,
        });
      },
    });

    heartbeatImportSkippedAssets(skippedAssets);

    heartbeat({
      target: input.target,
      chunkIndex: input.chunkIndex,
      itemCount: input.itemCount,
      importedDocCount,
      skippedAssetCount: skippedAssets.length,
      dryRun: input.dryRun,
      phase: "import",
    });

    return {
      chunkIndex: input.chunkIndex,
      itemCount: input.itemCount,
      importedDocCount,
      skippedAssets,
      imageAssetCount,
    };
  } finally {
    clearInterval(heartbeatTimer);
    clearChunkImportProgress(chunkWorkflowId);
  }
}
