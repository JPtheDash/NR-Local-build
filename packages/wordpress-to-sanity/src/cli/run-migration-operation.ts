import * as p from "@clack/prompts";

import {
  getActiveMigrationClient,
  getSanityMigrationEnv,
} from "#/client/client-context";
import { resolveChunkSize, resolveParallelism } from "#/client/pipeline-tuning";
import { discoverMigrationModules } from "#/cli/discover-migration-modules";
import {
  parsePostTypesFlag,
  type MigrationCommandFlags,
} from "#/cli/migration-command-flags";
import {
  pickMigrationMode,
  pickTargetIds,
  printSanityEnvNote,
} from "#/cli/interactive-prompts";
import {
  enforceMigrationProdSafety,
  resolveSkipProdSafetyFromNpmConfig,
} from "#/cli/migration-prod-guard";
import { runCleanupChain } from "#/cli/migration-cleanup-run";
import { runMigrationChain } from "#/cli/migration-run";
import type {
  MigrationOperationConfig,
  MigrationOperationKind,
} from "#/cli/migration-operation";
import { resolveMigrationsFromFlags } from "#/cli/resolve-migration-selection";
import {
  isPotentiallyDestructive,
  resolveMigrationsByIds,
} from "#/cli/resolve-ordered-migrations";
import {
  formatMigrationRunFailureOutro,
  formatMigrationRunOutro,
} from "#/etl/pipeline-messages";

function formatNoTargetsSelectedMessage(kind: MigrationOperationKind): string {
  if (kind === "import") {
    return "No targets selected.";
  }
  return `No targets selected for ${kind}.`;
}

export async function runMigrationOperation(opts: {
  operation: MigrationOperationConfig;
  migrationId: string | undefined;
  flags: MigrationCommandFlags;
  interactive: boolean;
  showIntro?: boolean;
}): Promise<void> {
  const showIntro = opts.showIntro ?? true;
  if (showIntro) {
    console.log("\n\n");
    p.intro("🏗️  Migration Tool (WordPress to Sanity)");
    const env = getSanityMigrationEnv();
    printSanityEnvNote({
      projectId: env.projectId,
      dataset: env.dataset,
      apiVersion: env.apiVersion,
    });
  }

  const modules = discoverMigrationModules(opts.operation.kind);
  if (modules.length === 0) {
    p.outro(opts.operation.emptyModulesMessage);
    console.log("\n");
    return;
  }

  let selectedMigrations;
  let apply = opts.flags.apply;

  if (opts.interactive) {
    const picked = await pickTargetIds(opts.operation, modules);
    if (picked === undefined) {
      return;
    }
    if (picked.length === 0) {
      p.outro(formatNoTargetsSelectedMessage(opts.operation.kind));
      return;
    }
    selectedMigrations = resolveMigrationsByIds(modules, picked);
    if (!apply) {
      const selectedApply = await pickMigrationMode();
      if (selectedApply === undefined) {
        return;
      }
      apply = selectedApply;
    }
  } else {
    const resolved = resolveMigrationsFromFlags(
      opts.operation,
      modules,
      opts.migrationId,
      opts.flags,
    );
    if (!resolved.ok) {
      p.outro(resolved.message);
      process.exitCode = resolved.exitCode;
      return;
    }
    selectedMigrations = resolved.migrations;
  }

  if (selectedMigrations.length === 0) {
    p.outro("No migrations to run.");
    process.exitCode = 1;
    return;
  }

  const env = getSanityMigrationEnv();
  const skipConfirm =
    opts.flags.confirm || resolveSkipProdSafetyFromNpmConfig();
  if (
    !(await enforceMigrationProdSafety({
      dataset: env.dataset,
      apply,
      potentiallyDestructive: isPotentiallyDestructive(apply, opts.operation),
      destructiveInProduction: opts.operation.prodGuard.destructiveInProduction,
      skipConfirm,
      interactive: opts.interactive,
    }))
  ) {
    return;
  }

  const { tuning } = getActiveMigrationClient();
  const batchSizeFlag = opts.flags["batch-size"];
  const parallelismFlag = opts.flags["max-parallel-chunks"];
  const batchSize =
    batchSizeFlag !== undefined
      ? resolveChunkSize(batchSizeFlag)
      : tuning.chunkSize;
  const maxParallelChunks =
    parallelismFlag !== undefined
      ? resolveParallelism(parallelismFlag)
      : tuning.parallelism;

  let succeeded = true;
  if (opts.operation.kind === "cleanup") {
    succeeded = await runCleanupChain({
      migrations: selectedMigrations,
      apply,
      batchSize,
      maxParallelChunks,
      limit: opts.flags.limit,
    });
  } else {
    await runMigrationChain({
      migrations: selectedMigrations,
      apply,
      batchSize,
      maxParallelChunks,
      limit: opts.flags.limit,
      postTypes: parsePostTypesFlag(opts.flags["post-types"]),
    });
  }

  p.outro(
    succeeded
      ? formatMigrationRunOutro(apply)
      : formatMigrationRunFailureOutro(),
  );
}
