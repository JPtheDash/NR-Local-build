import { DefaultLogger, type Logger, Runtime } from "@temporalio/worker";

export const suppressedWorkflowLogger: Logger = new DefaultLogger("ERROR");

let runtimeInstalled = false;

export function installSuppressedWorkflowLogger(): void {
  if (runtimeInstalled) {
    return;
  }
  runtimeInstalled = true;
  if (Runtime._instance !== undefined) {
    return;
  }
  Runtime.install({ logger: suppressedWorkflowLogger });
}
