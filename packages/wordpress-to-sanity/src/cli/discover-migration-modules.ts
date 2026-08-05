import type { MigrationOperationKind } from "#/cli/migration-operation";
import { getActiveMigrationClient } from "#/client/client-context";

export type DiscoveredMigration = {
  id: string;
  target: string;
  title: string;
};

export function discoverMigrationModules(
  kind: MigrationOperationKind,
): DiscoveredMigration[] {
  return getActiveMigrationClient().listMigrationsForOperation(kind);
}
