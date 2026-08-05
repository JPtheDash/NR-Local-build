import type { DiscoveredMigration } from "#/cli/discover-migration-modules";
import type {
  MigrationOperationConfig,
  MigrationOperationKind,
} from "#/cli/migration-operation";
import type { Migration } from "#/client/migration";
import type { MigrationEnvironment } from "#/client/migration-environment";
import type { PipelineTuning } from "#/client/pipeline-tuning";

export type MigrationClientConfig = {
  /** Validated environment (Sanity, MySQL, Temporal) the pipeline runs against. */
  environment: MigrationEnvironment;
  /** Ordered registry of every migration. Array order is the execution order. */
  migrations: readonly Migration[];
  /**
   * Pipeline tuning. Out-of-range values fall back to the tool default.
   * Per-run CLI flags still override these.
   */
  tuning?: {
    /** Posts per extract batch. */
    chunkSize?: number;
    /** Maximum extract chunks processed in parallel. */
    parallelism?: number;
  };
  /**
   * Directory under which persisted pipeline data is written
   * (`<appRoot>/data/<target>/…`). Only used when
   * `SANITY_MIGRATION_PERSIST_PIPELINE_DATA=true`. Defaults to `process.cwd()`.
   */
  appRoot?: string;
};

export type MigrationClient = {
  readonly appRoot: string;
  readonly environment: MigrationEnvironment;
  readonly migrations: readonly Migration[];
  readonly tuning: PipelineTuning;
  getMigration(name: string): Migration;
  getImportOperation(): MigrationOperationConfig;
  getCleanupOperation(): MigrationOperationConfig;
  getOperation(kind: MigrationOperationKind): MigrationOperationConfig;
  listMigrations(): DiscoveredMigration[];
  listMigrationsForOperation(
    kind: MigrationOperationKind,
  ): DiscoveredMigration[];
  /** Register this client and start the migration CLI. */
  run(argv?: readonly string[]): Promise<void>;
};

let activeClient: MigrationClient | undefined;

export function setActiveMigrationClient(client: MigrationClient): void {
  activeClient = client;
}

export function getActiveMigrationClient(): MigrationClient {
  if (activeClient === undefined) {
    throw new Error(
      "Migration client is not configured. Create it with `createMigrationClient(...)` before using the CLI.",
    );
  }
  return activeClient;
}

export function getAppRoot(): string {
  return getActiveMigrationClient().appRoot;
}

function getMigrationEnvironment(): MigrationEnvironment {
  return getActiveMigrationClient().environment;
}

export function getPipelineLabel(name: string): string {
  const migration = getActiveMigrationClient().migrations.find(
    (candidate) => candidate.name === name,
  );
  return migration?.title ?? name;
}

export function isPipelineDataPersistenceEnabled(): boolean {
  return getMigrationEnvironment().persistPipelineData;
}

export function getSanityMigrationEnv(): MigrationEnvironment["sanity"] {
  return getMigrationEnvironment().sanity;
}

export function getMysqlMigrationEnv(): MigrationEnvironment["mysql"] {
  return getMigrationEnvironment().mysql;
}

export function getWorkflowEnv(): MigrationEnvironment["workflow"] {
  return getMigrationEnvironment().workflow;
}

export function getWpUploadsBaseUrl(): string | undefined {
  return getMigrationEnvironment().wpUploadsBaseUrl;
}
