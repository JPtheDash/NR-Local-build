export type MigrationOperationKind = "import" | "cleanup";

export type MigrationOperationConfig = {
  kind: MigrationOperationKind;
  label: string;
  hint?: string;
  description: string;
  modulesDir: string;
  orderedTargets: readonly string[];
  allToken: "all";
  syntheticAllToken: string;
  emptyModulesMessage: string;
  prodGuard: {
    potentiallyDestructiveWhenDryRun: boolean;
    /** When true, production confirmation uses the destructive-changes prompt. */
    destructiveInProduction: boolean;
  };
};

const IMPORT_OPERATION_BASE = {
  kind: "import",
  label: "Import Content",
  hint: "📥 entries & assets",
  description: "Run the WordPress → Sanity migration pipeline for each target",
  modulesDir: "targets",
  allToken: "all",
  syntheticAllToken: "__import_all__",
  emptyModulesMessage:
    "No import targets are registered. Pass migrations to createMigrationClient.",
  prodGuard: {
    potentiallyDestructiveWhenDryRun: false,
    destructiveInProduction: false,
  },
} as const satisfies Omit<MigrationOperationConfig, "orderedTargets">;

const CLEANUP_OPERATION_BASE = {
  kind: "cleanup",
  label: "Clean Up Content",
  hint: "🧹 all owned entries & assets",
  description: "Remove imported entries and assets for the given targets",
  modulesDir: "targets",
  allToken: "all",
  syntheticAllToken: "__cleanup_all__",
  emptyModulesMessage:
    "No cleanup targets are registered. Register targets with transform and schema on the client.",
  prodGuard: {
    potentiallyDestructiveWhenDryRun: true,
    destructiveInProduction: true,
  },
} as const satisfies Omit<MigrationOperationConfig, "orderedTargets">;

export function createImportOperation(
  orderedTargets: readonly string[],
): MigrationOperationConfig {
  return {
    ...IMPORT_OPERATION_BASE,
    orderedTargets,
  };
}

export function createCleanupOperation(
  orderedTargets: readonly string[],
): MigrationOperationConfig {
  return {
    ...CLEANUP_OPERATION_BASE,
    orderedTargets,
  };
}

export const CLI_OPERATIONS = [
  "import",
  "cleanup",
] as const satisfies readonly MigrationOperationKind[];
