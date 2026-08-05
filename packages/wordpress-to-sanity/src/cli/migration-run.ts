import { rm } from "node:fs/promises";
import path from "node:path";

import * as p from "@clack/prompts";

import type { DiscoveredMigration } from "#/cli/discover-migration-modules";
import { getPipelineLabel } from "#/client/client-context";
import type { EtlPipelineStage } from "#/etl/pipeline-messages";
import {
  getCompletionCount,
  getCompletionStage,
  formatDryRunMigrationInProgress,
  formatPipelineFailed,
  formatPipelineRunComplete,
} from "#/etl/pipeline-messages";
import { assertSafeTargetSegment } from "#/etl/chunk-ndjson-path";
import { logImportCompletionSummary } from "#/sanity/report-import-skipped-assets";
import {
  formatLivePipelineMessage,
  PIPELINE_PROGRESS_POLL_MS,
  resolveLivePipelineDisplay,
  sleepMs,
} from "#/cli/workflow-pipeline-progress";
import {
  startMigrationWorkflowHandle,
  type StartMigrationInput,
} from "#/workflow/client";
import type {
  ChunkWorkflowResult,
  MigrationWorkflowResult,
} from "#/workflow/workflows";
import {
  getAppRoot,
  isPipelineDataPersistenceEnabled,
} from "#/client/client-context";
import { getWorkflowTarget } from "#/workflow/targets";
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

type WorkflowClient = Parameters<typeof startMigrationWorkflowHandle>[0];

type PipelineSpinner = ReturnType<typeof p.spinner> & {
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

async function clearTargetPipelineData(target: string): Promise<void> {
  assertSafeTargetSegment(target);
  const baseDir = path.join(getAppRoot(), "data", target);
  await Promise.all([
    rm(path.join(baseDir, "extracts"), { recursive: true, force: true }),
    rm(path.join(baseDir, "transforms"), { recursive: true, force: true }),
  ]);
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

function logImportPipelineCompletion(
  result: MigrationWorkflowResult,
  label: string,
  completionStage: EtlPipelineStage,
): void {
  if (completionStage !== "import") {
    return;
  }

  logImportCompletionSummary({
    step: (message) => {
      p.log.step(message);
    },
    warn: (message) => {
      p.log.warn(message);
    },
    label,
    imageAssetCount: result.imageAssetCount,
    skippedAssets: result.skippedAssets,
  });
}

function warnWorkflowOutcome(
  result: MigrationWorkflowResult,
  target: string,
): void {
  if (result.failedChunkIndexes.length > 0) {
    p.log.warn(
      `Some chunks failed: ${result.failedChunkIndexes.join(", ")} (target: ${target})`,
    );
  }
}

function updateSpinnerMessage(
  spinner: PipelineSpinner,
  message: string,
  lastMessage: { value: string },
): void {
  if (lastMessage.value === message) {
    return;
  }
  lastMessage.value = message;
  spinner.message(message);
}

async function pollPipelineProgress(
  client: WorkflowClient,
  workflowId: string,
  options: {
    label: string;
    hasLoadPipeline: boolean;
    cancelled: { value: boolean };
    lastStage: { value: EtlPipelineStage };
    chunkResultCache: Map<number, ChunkWorkflowResult>;
  },
  spinner: PipelineSpinner,
  lastMessage: { value: string },
): Promise<void> {
  while (!options.cancelled.value) {
    await sleepMs(PIPELINE_PROGRESS_POLL_MS);
    if (options.cancelled.value) {
      return;
    }
    const display = await resolveLivePipelineDisplay(client, workflowId, {
      hasLoadPipeline: options.hasLoadPipeline,
      chunkResultCache: options.chunkResultCache,
    });
    if (
      display.kind === "stage" &&
      (display.stage === "extract" ||
        display.stage === "transform" ||
        display.stage === "import")
    ) {
      options.lastStage.value = display.stage;
    }
    updateSpinnerMessage(
      spinner,
      formatLivePipelineMessage(display, options.label),
      lastMessage,
    );
  }
}

async function runWorkflowWithPipelineProgress(options: {
  client: WorkflowClient;
  label: string;
  hasLoadPipeline: boolean;
  dryRun: boolean;
  workflowInput: StartMigrationInput;
  target: string;
}): Promise<void> {
  const { client, label, hasLoadPipeline, dryRun, workflowInput, target } =
    options;
  const { handle, workflowId } = await startMigrationWorkflowHandle(
    client,
    workflowInput,
  );

  const spinner = p.spinner() as PipelineSpinner;
  const completionStage = getCompletionStage(hasLoadPipeline);
  const lastStage = { value: completionStage };
  const resultPromise = handle.result();

  if (dryRun) {
    spinner.start(formatDryRunMigrationInProgress(label));
    try {
      const result = await resultPromise;
      spinner.stop(
        formatPipelineRunComplete({
          stage: completionStage,
          count: getCompletionCount(completionStage, {
            extractedItemCount: result.extractedItemCount,
            transformedDocCount: result.transformedDocCount,
            importedDocCount: result.importedDocCount,
          }),
          label,
          dryRun,
        }),
      );
      warnWorkflowOutcome(result, target);
      logImportPipelineCompletion(result, label, completionStage);
    } catch (err) {
      spinner.stop(formatPipelineFailed({ stage: lastStage.value, label }));
      throw err;
    }
    return;
  }

  const lastMessage = { value: "" };
  const chunkResultCache = new Map<number, ChunkWorkflowResult>();
  const initialDisplay = await resolveLivePipelineDisplay(client, workflowId, {
    hasLoadPipeline,
    chunkResultCache,
  });
  const initialMessage = formatLivePipelineMessage(initialDisplay, label);
  lastMessage.value = initialMessage;
  spinner.start(initialMessage);

  const pollCancelled = { value: false };
  const pollPromise = pollPipelineProgress(
    client,
    workflowId,
    {
      label,
      hasLoadPipeline,
      cancelled: pollCancelled,
      lastStage,
      chunkResultCache,
    },
    spinner,
    lastMessage,
  );

  try {
    const result = await resultPromise;
    pollCancelled.value = true;
    await pollPromise.catch(() => {});

    spinner.stop(
      formatPipelineRunComplete({
        stage: completionStage,
        count: getCompletionCount(completionStage, {
          extractedItemCount: result.extractedItemCount,
          transformedDocCount: result.transformedDocCount,
          importedDocCount: result.importedDocCount,
        }),
        label,
        dryRun,
      }),
    );
    warnWorkflowOutcome(result, target);
    logImportPipelineCompletion(result, label, completionStage);
  } catch (err) {
    pollCancelled.value = true;
    await pollPromise.catch(() => {});
    spinner.stop(formatPipelineFailed({ stage: lastStage.value, label }));
    throw err;
  }
}

export async function runMigrationChain(options: {
  migrations: readonly DiscoveredMigration[];
  apply: boolean;
  batchSize: number;
  maxParallelChunks: number;
  limit: number | undefined;
  postTypes: readonly string[] | undefined;
}): Promise<void> {
  const dryRun = !options.apply;
  let handles: WorkerHandles;
  try {
    handles = await startWorkerHandles();
  } catch (err) {
    if (err instanceof WorkflowRuntimeUnavailableError) {
      reportWorkflowRuntimeUnavailable(err);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  const workflowInput = (target: string): StartMigrationInput => ({
    target,
    dryRun,
    persistPipelineData: isPipelineDataPersistenceEnabled(),
    batchSize: options.batchSize,
    maxParallelChunks: options.maxParallelChunks,
    ...(options.limit !== undefined ? { limit: options.limit } : {}),
    ...(options.postTypes !== undefined
      ? { postTypes: options.postTypes }
      : {}),
  });

  try {
    for (const meta of options.migrations) {
      const label = getPipelineLabel(meta.target);
      const hasLoadPipeline =
        getWorkflowTarget(meta.target).transform !== undefined;
      if (isPipelineDataPersistenceEnabled()) {
        await clearTargetPipelineData(meta.target);
      }
      await runWorkflowWithPipelineProgress({
        client: handles.runtime.client,
        label,
        hasLoadPipeline,
        dryRun,
        workflowInput: workflowInput(meta.target),
        target: meta.target,
      });
    }
  } finally {
    await shutdownWorkerHandles(handles);
  }
}
