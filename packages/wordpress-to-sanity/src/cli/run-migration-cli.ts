import { fileURLToPath } from "node:url";

import { execute } from "@oclif/core";

import { getActiveMigrationClient } from "#/client/client-context";
import { WorkflowRuntimeUnavailableError } from "#/workflow/server";

function normalizeArgvForOclif(argv: readonly string[]): string[] {
  if (argv.length === 0) {
    return ["run"];
  }
  if (argv[0] === "run" || argv[0] === "import" || argv[0] === "cleanup") {
    return [...argv];
  }
  if (argv[0]?.startsWith("-")) {
    return ["run", ...argv];
  }
  return ["import", ...argv];
}

export async function runMigrationCli(
  argv: readonly string[] = process.argv.slice(2),
): Promise<void> {
  getActiveMigrationClient();

  const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
  const normalizedArgv = normalizeArgvForOclif(argv);
  process.argv = [process.argv[0]!, process.argv[1]!, ...normalizedArgv];
  await execute({
    development: true,
    dir: packageRoot,
  });
}

export async function runMigrationCliMain(
  argv: readonly string[] = process.argv.slice(2),
): Promise<void> {
  try {
    await runMigrationCli(argv);
  } catch (err: unknown) {
    if (err instanceof WorkflowRuntimeUnavailableError) {
      console.error(err.message);
    } else {
      console.error(err);
    }
    process.exitCode = 1;
  }
}
