import { Client, Connection } from "@temporalio/client";
import { TestWorkflowEnvironment } from "@temporalio/testing";
import { NativeConnection } from "@temporalio/worker";

import { getWorkflowEnv } from "#/client/client-context";

import { installSuppressedWorkflowLogger } from "./suppress-workflow-logger";

const EXTERNAL_CONNECT_TIMEOUT_MS = 5_000;

export type WorkflowRuntime = {
  connection: Connection;
  nativeConnection: NativeConnection;
  client: Client;
  namespace: string;
  taskQueue: string;
  address: string;
  shutdown(): Promise<void>;
};

// Thrown when WORKFLOW_ADDRESS is set but the Temporal server cannot be reached.
// Callers should catch this and present a friendly "start temporal" message rather
// than dumping the underlying gRPC stack trace.
export class WorkflowRuntimeUnavailableError extends Error {
  override readonly name = "WorkflowRuntimeUnavailableError";

  constructor(
    readonly address: string,
    override readonly cause: unknown,
  ) {
    super(`Cannot connect to the Temporal server at ${address}.`);
  }
}

export async function startWorkflowRuntime(): Promise<WorkflowRuntime> {
  installSuppressedWorkflowLogger();
  const workflowEnv = getWorkflowEnv();

  if (workflowEnv.serverAddress !== undefined) {
    return startExternalRuntime({
      address: workflowEnv.serverAddress,
      namespace: workflowEnv.namespace,
      taskQueue: workflowEnv.taskQueue,
    });
  }

  return startEmbeddedRuntime({
    namespace: workflowEnv.namespace,
    taskQueue: workflowEnv.taskQueue,
  });
}

async function startExternalRuntime(opts: {
  address: string;
  namespace: string;
  taskQueue: string;
}): Promise<WorkflowRuntime> {
  let connection: Connection;
  let nativeConnection: NativeConnection;
  try {
    connection = await Connection.connect({
      address: opts.address,
      connectTimeout: EXTERNAL_CONNECT_TIMEOUT_MS,
    });
    nativeConnection = await NativeConnection.connect({
      address: opts.address,
    });
  } catch (err) {
    throw new WorkflowRuntimeUnavailableError(opts.address, err);
  }
  const client = new Client({
    connection,
    namespace: opts.namespace,
  });
  return {
    connection,
    nativeConnection,
    client,
    namespace: opts.namespace,
    taskQueue: opts.taskQueue,
    address: opts.address,
    async shutdown() {
      await nativeConnection.close();
      await connection.close();
    },
  };
}

async function startEmbeddedRuntime(opts: {
  namespace: string;
  taskQueue: string;
}): Promise<WorkflowRuntime> {
  const env = await TestWorkflowEnvironment.createLocal({
    server: {
      namespace: opts.namespace,
      ui: false,
      log: { format: "pretty", level: "error" },
      extraArgs: ["-o", "none"],
    },
  });
  return {
    connection: env.connection,
    nativeConnection: env.nativeConnection,
    client: env.client,
    namespace: env.namespace ?? opts.namespace,
    taskQueue: opts.taskQueue,
    address: env.address,
    async shutdown() {
      await env.teardown();
    },
  };
}
