import {
  createCleanupOperation,
  createImportOperation,
  type MigrationOperationKind,
} from "#/cli/migration-operation";
import {
  isCleanupEligible,
  parseMigration,
  type Migration,
} from "#/client/migration";
import { resolveChunkSize, resolveParallelism } from "#/client/pipeline-tuning";
import {
  setActiveMigrationClient,
  type MigrationClient,
  type MigrationClientConfig,
} from "#/client/client-context";
import type { DiscoveredMigration } from "#/cli/discover-migration-modules";

function buildMigrationRegistry(
  migrations: readonly Migration[],
): Map<string, Migration> {
  if (migrations.length === 0) {
    throw new Error("createMigrationClient requires at least one migration");
  }
  const registry = new Map<string, Migration>();
  migrations.forEach((migration, index) => {
    const validated = parseMigration(migration, `migrations[${index}]`);
    if (registry.has(validated.name)) {
      throw new Error(`Duplicate migration name "${validated.name}"`);
    }
    registry.set(validated.name, validated);
  });
  return registry;
}

function toDiscoveredMigration(migration: Migration): DiscoveredMigration {
  return {
    id: migration.name,
    target: migration.name,
    title: migration.title ?? migration.name,
  };
}

/**
 * Create a WordPress → Sanity migration client. Configure it with the validated
 * environment and the ordered migration registry, then call `run()`.
 */
export function createMigrationClient(
  config: MigrationClientConfig,
): MigrationClient {
  const registry = buildMigrationRegistry(config.migrations);
  const migrations = [...registry.values()];

  const client: MigrationClient = {
    appRoot: config.appRoot ?? process.cwd(),
    environment: config.environment,
    migrations,
    tuning: {
      chunkSize: resolveChunkSize(config.tuning?.chunkSize),
      parallelism: resolveParallelism(config.tuning?.parallelism),
    },
    getMigration(name) {
      const migration = registry.get(name);
      if (migration === undefined) {
        const registered = [...registry.keys()].join(", ") || "(none)";
        throw new Error(
          `Unknown migration "${name}". Registered: ${registered}`,
        );
      }
      return migration;
    },
    getImportOperation() {
      return createImportOperation(
        migrations.map((migration) => migration.name),
      );
    },
    getCleanupOperation() {
      return createCleanupOperation(
        migrations
          .filter((migration) => isCleanupEligible(migration))
          .map((migration) => migration.name),
      );
    },
    getOperation(kind: MigrationOperationKind) {
      if (kind === "import") {
        return client.getImportOperation();
      }
      return client.getCleanupOperation();
    },
    listMigrations() {
      return client.listMigrationsForOperation("import");
    },
    listMigrationsForOperation(kind: MigrationOperationKind) {
      if (kind === "import") {
        return migrations.map(toDiscoveredMigration);
      }
      return migrations
        .filter((migration) => isCleanupEligible(migration))
        .map(toDiscoveredMigration);
    },
    async run(argv) {
      setActiveMigrationClient(client);
      const { runMigrationCliMain } = await import("#/cli/run-migration-cli");
      await runMigrationCliMain(argv);
    },
  };

  setActiveMigrationClient(client);
  return client;
}

export type {
  MigrationClient,
  MigrationClientConfig,
} from "#/client/client-context";
export type { MigrationEnvironment } from "#/client/migration-environment";
export type { Migration } from "#/client/migration";
export { defineMigration } from "#/client/migration";
