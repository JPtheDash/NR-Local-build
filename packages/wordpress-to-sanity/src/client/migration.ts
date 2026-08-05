import type { WpExtractItem } from "#/db/wp-extract-output";
import type { MigrationExtractOptions } from "#/etl/extract-options";
import type { SanityDocumentLike } from "@sanity/types";
import type {
  MigrationLoadInput,
  MigrationLoadResult,
} from "#/sanity/import-to-sanity";

type MigrationExtract = () => MigrationExtractOptions;

type MigrationTransform = (
  item: WpExtractItem,
) => SanityDocumentLike | null | undefined;

type MigrationLoad = (
  input: MigrationLoadInput,
) => Promise<MigrationLoadResult>;

/**
 * A single content migration (one WordPress post type → one Sanity document
 * type). Migrations are registered with the client in execution order.
 */
export type Migration = {
  /** Unique slug used on the CLI and as the pipeline-data folder name, e.g. `"my-target"`. */
  name: string;
  /** Display name shown in the CLI picker and progress output. Defaults to `name`. */
  title?: string;
  extract: MigrationExtract;
  transform?: MigrationTransform;
  load?: MigrationLoad;
  /**
   * Sanity document type name this target owns. Enables cleanup (the delete
   * query and `references()`-based image-asset discovery key off it) without
   * importing the live schema or any extracted manifest.
   */
  documentType?: string;
};

export function isCleanupEligible(migration: Migration): boolean {
  return (
    migration.transform !== undefined && migration.documentType !== undefined
  );
}

const MIGRATION_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/**
 * Identity helper that validates a migration definition and gives full type
 * inference at the call site. Use it in each `targets/<name>.ts` file.
 */
export function defineMigration(migration: Migration): Migration {
  return parseMigration(migration, "defineMigration()");
}

export function parseMigration(value: unknown, source: string): Migration {
  if (value === undefined || value === null || typeof value !== "object") {
    throw new Error(`Invalid migration (expected an object) in ${source}`);
  }
  const { name, title, extract, transform, load, documentType } =
    value as Migration;
  if (typeof name !== "string" || !MIGRATION_NAME_PATTERN.test(name)) {
    throw new Error(
      `Invalid migration (name must match ${String(MIGRATION_NAME_PATTERN)}) in ${source}`,
    );
  }
  if (
    title !== undefined &&
    (typeof title !== "string" || title.length === 0)
  ) {
    throw new Error(
      `Invalid migration (title must be a non-empty string) in ${source}`,
    );
  }
  if (typeof extract !== "function") {
    throw new Error(`Invalid migration (need extract()) in ${source}`);
  }
  if (transform !== undefined && typeof transform !== "function") {
    throw new Error(
      `Invalid migration (transform must be a function) in ${source}`,
    );
  }
  if (load !== undefined && typeof load !== "function") {
    throw new Error(`Invalid migration (load must be a function) in ${source}`);
  }
  if (
    documentType !== undefined &&
    (typeof documentType !== "string" || documentType.length === 0)
  ) {
    throw new Error(
      `Invalid migration (documentType must be a non-empty string) in ${source}`,
    );
  }
  return { name, title, extract, transform, load, documentType };
}
