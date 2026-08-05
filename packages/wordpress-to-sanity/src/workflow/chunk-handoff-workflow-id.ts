import { activityInfo } from "@temporalio/activity";

export function getCurrentChunkHandoffWorkflowId(): string {
  const workflowId = activityInfo().workflowExecution?.workflowId;
  if (workflowId === undefined || workflowId.length === 0) {
    throw new Error(
      "chunk pipeline handoff requires a chunk child workflow execution id",
    );
  }
  return workflowId;
}
