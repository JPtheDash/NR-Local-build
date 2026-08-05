import type { Client, WorkflowHandle } from "@temporalio/client";

import { getWorkflowEnv } from "#/client/client-context";
import {
  cleanupWorkflow,
  migrationWorkflow,
  type CleanupWorkflowInput,
  type MigrationWorkflowInput,
} from "#/workflow/workflows";

export type StartMigrationInput = Omit<MigrationWorkflowInput, "runId"> & {
  runId?: string;
};

export type StartCleanupInput = Omit<CleanupWorkflowInput, "runId"> & {
  runId?: string;
};

type MigrationWorkflowHandle = {
  handle: WorkflowHandle<typeof migrationWorkflow>;
  runId: string;
  workflowId: string;
};

function buildRunId(target: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  return `${target}-${stamp}`;
}

function migrationWorkflowIdForRun(runId: string): string {
  return `migration-import-${runId}`;
}

function cleanupWorkflowIdForRun(runId: string): string {
  return `migration-cleanup-${runId}`;
}

export async function startMigrationWorkflowHandle(
  client: Client,
  input: StartMigrationInput,
): Promise<MigrationWorkflowHandle> {
  const runId = input.runId ?? buildRunId(input.target);
  const workflowId = migrationWorkflowIdForRun(runId);
  const { taskQueue } = getWorkflowEnv();
  const handle = await client.workflow.start(migrationWorkflow, {
    taskQueue,
    workflowId,
    args: [{ ...input, runId }],
  });
  return { handle, runId, workflowId };
}

type CleanupWorkflowHandle = {
  handle: WorkflowHandle<typeof cleanupWorkflow>;
  runId: string;
  workflowId: string;
};

export async function startCleanupWorkflowHandle(
  client: Client,
  input: StartCleanupInput,
): Promise<CleanupWorkflowHandle> {
  const runId = input.runId ?? buildRunId(input.target);
  const workflowId = cleanupWorkflowIdForRun(runId);
  const { taskQueue } = getWorkflowEnv();
  const handle = await client.workflow.start(cleanupWorkflow, {
    taskQueue,
    workflowId,
    args: [{ ...input, runId }],
  });
  return { handle, runId, workflowId };
}
