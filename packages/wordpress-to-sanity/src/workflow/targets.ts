import type { Migration } from "#/client/migration";
import { getActiveMigrationClient } from "#/client/client-context";

export async function loadWorkflowTargets(): Promise<void> {
  getActiveMigrationClient();
}

export function getWorkflowTarget(slug: string): Migration {
  return getActiveMigrationClient().getMigration(slug);
}
