import * as p from "@clack/prompts";

import type { DiscoveredMigration } from "#/cli/discover-migration-modules";
import {
  formatLiveCleanupMessage,
  pollCleanupProgress,
  resolveLiveCleanupDisplay,
} from "#/cli/cleanup-workflow-progress";
import { getPipelineLabel } from "#/client/client-context";
import {
  formatCleanupAssetsComplete,
  formatCleanupComplete,
  formatCleanupDryRunAssetsComplete,
  formatCleanupDryRunComplete,
} from "#/etl/pipeline-messages";
import {
  startCleanupWorkflowHandle,
  type StartCleanupInput,
} from "#/workflow/client";
import type { CleanupChunkResult } from "#/workflow/cleanup-activity-contracts";
import type { CleanupWorkflowResult } from "#/workflow/workflows";
import {
  startWorkflowRuntime,
  WorkflowRuntimeUnavailableError,
  type WorkflowRuntime,
} from "#/workflow/server";
import { createMigrationWorker, waitForWorkerStopped } from "#/workflow/worker";
import type { Worker } from "@temporalio/worker";

type WorkerHandles = {
  runtime: WorkflowRuntime;
  worker: Worker;
  workerRun: Promise<void>;
};

type WorkflowClient = Parameters<typeof startCleanupWorkflowHandle>[0];

type CleanupSpinner = ReturnType<typeof p.spinner> & {
  message: (text?: string) => void;
};

async function startWorkerHandles(): Promise<WorkerHandles> {
  const runtime = await startWorkflowRuntime();
  const worker = await createMigrationWorker({
    connection: runtime.nativeConnection,
    namespace: runtime.namespace,
    taskQueue: runtime.taskQueue,
  });
  const workerRun = worker.run();
  return { runtime, worker, workerRun };
}

async function shutdownWorkerHandles(handles: WorkerHandles): Promise<void> {
  await waitForWorkerStopped(handles.worker);
  await handles.workerRun;
  await handles.runtime.shutdown();
}

function reportWorkflowRuntimeUnavailable(
  err: WorkflowRuntimeUnavailableError,
): void {
  p.log.error(`Cannot connect to the Temporal server at ${err.address}.`);
  p.note(
    [
      "`WORKFLOW_ADDRESS` is set in your environment, so the CLI",
      "is trying to connect to a standalone Temporal server.",
      "",
      "Start the Temporal dev server in another terminal:",
      "",
      "  brew install temporal      # one-time install",
      "  temporal server start-dev  # UI at http://localhost:8233",
      "",
      "Then re-run the migration command.",
      "",
      "Alternatively, unset WORKFLOW_ADDRESS in your environment",
      "to use the embedded Temporal engine (no UI).",
    ].join("\n"),
    "Temporal server unreachable",
  );
  p.outro("👋 Migration aborted. Workflow engine is not running.");
}

function warnCleanupOutcome(
  result: CleanupWorkflowResult,
  target: string,
): void {
  if (result.failedChunkIndexes.length > 0) {
    p.log.warn(
      `Some cleanup chunks failed: ${result.failedChunkIndexes.join(", ")} (target: ${target})`,
    );
  }
  if (result.failedDeleteCount > 0) {
    const samples = result.failedDeleteSamples
      .map((failure) => `  • ${failure.id} — ${failure.reason}`)
      .join("\n");
    const more =
      result.failedDeleteCount > result.failedDeleteSamples.length
        ? `\n  …and ${result.failedDeleteCount - result.failedDeleteSamples.length} more`
        : "";
    p.log.warn(
      `Skipped ${result.failedDeleteCount} document(s) that could not be deleted (target: ${target}):\n${samples}${more}`,
    );
  }
}

function logCleanupAssetSummary(
  result: CleanupWorkflowResult,
  label: string,
  dryRun: boolean,
): void {
  if (result.assetCount <= 0) {
    return;
  }
  p.log.step(
    dryRun
      ? formatCleanupDryRunAssetsComplete(result.assetCount, label)
      : formatCleanupAssetsComplete(result.assetCount, label),
  );
}

async function runCleanupWorkflowWithProgress(options: {
  client: WorkflowClient;
  label: string;
  dryRun: boolean;
  workflowInput: StartCleanupInput;
  target: string;
}): Promise<CleanupWorkflowResult> {
  const { client, label, dryRun, workflowInput, target } = options;
  const { handle, workflowId } = await startCleanupWorkflowHandle(
    client,
    workflowInput,
  );

  const spinner = p.spinner() as CleanupSpinner;
  const chunkResultCache = new Map<number, CleanupChunkResult>();
  const resultPromise = handle.result();
  const lastMessage = { value: "" };

  const initialDisplay = await resolveLiveCleanupDisplay(
    client,
    workflowId,
    chunkResultCache,
  );
  const initialMessage = formatLiveCleanupMessage(
    initialDisplay,
    label,
    dryRun,
  );
  lastMessage.value = initialMessage;
  spinner.start(initialMessage);

  const pollCancelled = { value: false };
  const pollPromise = pollCleanupProgress(
    client,
    workflowId,
    label,
    dryRun,
    pollCancelled,
    chunkResultCache,
    spinner,
    lastMessage,
  );

  try {
    const result = await resultPromise;
    pollCancelled.value = true;
    await pollPromise.catch(() => {});

    spinner.stop(
      dryRun
        ? formatCleanupDryRunComplete(result.documentCount, label)
        : formatCleanupComplete(result.documentCount, label),
    );
    warnCleanupOutcome(result, target);
    logCleanupAssetSummary(result, label, dryRun);
    return result;
  } catch (err) {
    pollCancelled.value = true;
    await pollPromise.catch(() => {});
    spinner.stop(`Failed to clean up ${label}`);
    throw err;
  }
}

export async function runCleanupChain(options: {
  migrations: readonly DiscoveredMigration[];
  apply: boolean;
  batchSize: number;
  maxParallelChunks: number;
  limit: number | undefined;
}): Promise<boolean> {
  const dryRun = !options.apply;
  let handles: WorkerHandles;
  try {
    handles = await startWorkerHandles();
  } catch (err) {
    if (err instanceof WorkflowRuntimeUnavailableError) {
      reportWorkflowRuntimeUnavailable(err);
      process.exitCode = 1;
      return false;
    }
    throw err;
  }

  const workflowInput = (target: string): StartCleanupInput => ({
    target,
    dryRun,
    batchSize: options.batchSize,
    maxParallelChunks: options.maxParallelChunks,
    ...(options.limit !== undefined ? { limit: options.limit } : {}),
  });

  // Clean up in reverse import order so dependents (e.g. articles) are deleted
  // before the documents they reference (authors, categories, sections).
  const orderedMigrations = [...options.migrations].reverse();

  const failedTargets: string[] = [];
  try {
    for (const meta of orderedMigrations) {
      const label = getPipelineLabel(meta.target);
      try {
        await runCleanupWorkflowWithProgress({
          client: handles.runtime.client,
          label,
          dryRun,
          workflowInput: workflowInput(meta.target),
          target: meta.target,
        });
      } catch (err) {
        // A whole-target cleanup can fail (e.g. planning, asset deletion, or a
        // connection error). Surface the reason cleanly and move on to the next
        // target rather than aborting the chain — clean up what we can.
        p.log.error(
          `Cleanup failed for ${label}: ${cleanupFailureReason(err)}`,
        );
        failedTargets.push(label);
      }
    }
  } finally {
    await shutdownWorkerHandles(handles);
  }

  if (failedTargets.length > 0) {
    p.log.error(`Cleanup did not complete for: ${failedTargets.join(", ")}`);
    process.exitCode = 1;
    return false;
  }
  return true;
}

function cleanupFailureReason(err: unknown): string {
  // Temporal wraps the real error several causes deep ("Activity task failed" →
  // … → the actual Sanity message); walk to the deepest message we can find.
  let current: unknown = err;
  let deepest: string | undefined;
  for (
    let depth = 0;
    depth < 20 && current !== null && typeof current === "object";
    depth += 1
  ) {
    const message = (current as { message?: unknown }).message;
    if (typeof message === "string" && message.trim().length > 0) {
      deepest = message;
    }
    current = (current as { cause?: unknown }).cause;
  }
  return deepest === undefined ? "Unknown error" : firstLine(deepest);
}

function firstLine(text: string): string {
  return text.split("\n")[0]?.trim() ?? text.trim();
}
