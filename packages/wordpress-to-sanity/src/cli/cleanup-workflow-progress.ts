import type { Client } from "@temporalio/client";
import { WorkflowNotFoundError } from "@temporalio/client";

import {
  formatCleanupDocumentsInProgress,
  formatCleanupPlanningInProgress,
  formatCleanupAssetsWithCount,
  formatCleanupDocumentsWithCount,
} from "#/etl/pipeline-messages";
import { computeChunkCount } from "#/workflow/chunk-plan";
import type { CleanupChunkResult } from "#/workflow/cleanup-activity-contracts";
import {
  getCleanupAssetProgress,
  getCleanupChunkProgress,
} from "#/workflow/cleanup-progress-store";
import {
  cleanupChunkWorkflow,
  cleanupProgressQuery,
} from "#/workflow/workflows";
import {
  sleepMs,
  PIPELINE_PROGRESS_POLL_MS,
} from "#/cli/workflow-pipeline-progress";

export type LiveCleanupDisplay =
  | { kind: "planning" }
  | { kind: "documents"; processed: number; total: number }
  | { kind: "assets"; processed: number; total: number }
  | { kind: "generic" };

function cleanupChunkWorkflowId(
  parentWorkflowId: string,
  chunkIndex: number,
): string {
  return `${parentWorkflowId}-chunk-${chunkIndex}`;
}

async function fetchCleanupChunkResult(
  client: Client,
  parentWorkflowId: string,
  chunkIndex: number,
  cache: Map<number, CleanupChunkResult>,
): Promise<CleanupChunkResult | undefined> {
  const cached = cache.get(chunkIndex);
  if (cached !== undefined) {
    return cached;
  }
  try {
    const handle = client.workflow.getHandle<typeof cleanupChunkWorkflow>(
      cleanupChunkWorkflowId(parentWorkflowId, chunkIndex),
    );
    const result = await handle.result();
    cache.set(chunkIndex, result);
    return result;
  } catch {
    return undefined;
  }
}

async function describeChunkStatus(
  client: Client,
  parentWorkflowId: string,
  chunkIndex: number,
): Promise<"not_started" | "running" | "completed" | "failed"> {
  try {
    const handle = client.workflow.getHandle(
      cleanupChunkWorkflowId(parentWorkflowId, chunkIndex),
    );
    const name = (await handle.describe()).status.name;
    if (name === "RUNNING") {
      return "running";
    }
    if (name === "COMPLETED") {
      return "completed";
    }
    if (name === "FAILED" || name === "TERMINATED" || name === "TIMED_OUT") {
      return "failed";
    }
    return "not_started";
  } catch (err) {
    if (err instanceof WorkflowNotFoundError) {
      return "not_started";
    }
    return "not_started";
  }
}

async function countProcessedDocuments(
  client: Client,
  parentWorkflowId: string,
  chunkCount: number,
  totalCount: number,
  cache: Map<number, CleanupChunkResult>,
): Promise<number> {
  let processed = 0;
  for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex += 1) {
    const status = await describeChunkStatus(
      client,
      parentWorkflowId,
      chunkIndex,
    );
    if (status === "completed") {
      const result = await fetchCleanupChunkResult(
        client,
        parentWorkflowId,
        chunkIndex,
        cache,
      );
      processed += result?.documentCount ?? 0;
      continue;
    }
    if (status === "running") {
      const liveProgress = getCleanupChunkProgress(
        cleanupChunkWorkflowId(parentWorkflowId, chunkIndex),
      );
      if (liveProgress !== undefined) {
        processed += liveProgress.current;
      }
    }
  }
  return Math.min(processed, totalCount);
}

export async function resolveLiveCleanupDisplay(
  client: Client,
  parentWorkflowId: string,
  chunkResultCache: Map<number, CleanupChunkResult>,
): Promise<LiveCleanupDisplay> {
  try {
    const parentHandle = client.workflow.getHandle(parentWorkflowId);
    const progress = await parentHandle.query(cleanupProgressQuery);

    if (progress.phase === "planning") {
      return { kind: "planning" };
    }
    if (progress.phase === "assets") {
      const liveProgress = getCleanupAssetProgress(parentWorkflowId);
      return {
        kind: "assets",
        processed: liveProgress?.current ?? 0,
        total: progress.assetCount,
      };
    }

    const processed = await countProcessedDocuments(
      client,
      parentWorkflowId,
      progress.chunkCount,
      progress.totalCount,
      chunkResultCache,
    );

    return {
      kind: "documents",
      processed,
      total: progress.totalCount,
    };
  } catch {
    return { kind: "generic" };
  }
}

export function formatLiveCleanupMessage(
  display: LiveCleanupDisplay,
  label: string,
  dryRun = false,
): string {
  if (display.kind === "planning") {
    return formatCleanupPlanningInProgress(label, dryRun);
  }
  if (display.kind === "documents") {
    return formatCleanupDocumentsWithCount({
      label,
      processed: display.processed,
      total: display.total,
      dryRun,
    });
  }
  if (display.kind === "assets") {
    return formatCleanupAssetsWithCount({
      label,
      processed: display.processed,
      total: display.total,
      dryRun,
    });
  }
  return formatCleanupDocumentsInProgress(label);
}

export async function pollCleanupProgress(
  client: Client,
  workflowId: string,
  label: string,
  dryRun: boolean,
  cancelled: { value: boolean },
  chunkResultCache: Map<number, CleanupChunkResult>,
  spinner: { message: (text?: string) => void },
  lastMessage: { value: string },
): Promise<void> {
  while (!cancelled.value) {
    await sleepMs(PIPELINE_PROGRESS_POLL_MS);
    if (cancelled.value) {
      return;
    }
    const display = await resolveLiveCleanupDisplay(
      client,
      workflowId,
      chunkResultCache,
    );
    const message = formatLiveCleanupMessage(display, label, dryRun);
    if (lastMessage.value !== message) {
      lastMessage.value = message;
      spinner.message(message);
    }
  }
}

export function estimateCleanupChunkCount(
  totalCount: number,
  batchSize: number,
): number {
  return computeChunkCount(totalCount, batchSize);
}
