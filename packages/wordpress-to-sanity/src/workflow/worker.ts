import { fileURLToPath } from "node:url";

import {
  bundleWorkflowCode,
  NativeConnection,
  Worker,
  type State,
} from "@temporalio/worker";

import {
  extractChunkActivity,
  loadChunkActivity,
  planChunkBoundaryActivity,
  planChunksActivity,
  transformChunkActivity,
} from "#/workflow/activities";
import { cleanupChunkActivity } from "#/workflow/activities/cleanup-chunk-activity";
import { collectCleanupAssetsActivity } from "#/workflow/activities/collect-cleanup-assets-activity";
import { deleteCleanupAssetsActivity } from "#/workflow/activities/delete-cleanup-assets-activity";
import { planCleanupChunksActivity } from "#/workflow/activities/plan-cleanup-chunks-activity";
import { suppressedWorkflowLogger } from "#/workflow/suppress-workflow-logger";
import { loadWorkflowTargets } from "#/workflow/targets";

export async function createMigrationWorker(opts: {
  connection: NativeConnection;
  namespace: string;
  taskQueue: string;
}): Promise<Worker> {
  await loadWorkflowTargets();
  const workflowsPath = fileURLToPath(
    new URL("./workflows.ts", import.meta.url),
  );
  const workflowBundle = await bundleWorkflowCode({
    workflowsPath,
    logger: suppressedWorkflowLogger,
  });
  return Worker.create({
    connection: opts.connection,
    namespace: opts.namespace,
    taskQueue: opts.taskQueue,
    workflowBundle,
    activities: {
      planChunksActivity,
      planChunkBoundaryActivity,
      extractChunkActivity,
      transformChunkActivity,
      loadChunkActivity,
      planCleanupChunksActivity,
      collectCleanupAssetsActivity,
      cleanupChunkActivity,
      deleteCleanupAssetsActivity,
    },
  });
}

const WORKER_TERMINAL_STATES: State[] = ["STOPPED", "FAILED"];
const WORKER_STOP_POLL_MS = 25;
const WORKER_STOP_TIMEOUT_MS = 30_000;

export async function waitForWorkerStopped(worker: Worker): Promise<void> {
  if (WORKER_TERMINAL_STATES.includes(worker.getState())) {
    return;
  }
  worker.shutdown();
  const deadline = Date.now() + WORKER_STOP_TIMEOUT_MS;
  while (!WORKER_TERMINAL_STATES.includes(worker.getState())) {
    if (Date.now() > deadline) {
      throw new Error("Workflow worker did not stop before timeout");
    }
    await new Promise((resolve) => {
      setTimeout(resolve, WORKER_STOP_POLL_MS);
    });
  }
}
