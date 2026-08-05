import * as p from "@clack/prompts";

import type { DiscoveredMigration } from "#/cli/discover-migration-modules";
import type { MigrationCommandFlags } from "#/cli/migration-command-flags";
import type { MigrationOperationConfig } from "#/cli/migration-operation";
import {
  findMissingOrderedIds,
  getOrderedTargetIds,
  parseTargetsArg,
  rejectCompoundTargetToken,
  resolveMigrationsByIds,
  resolveOrderedSelection,
} from "#/cli/resolve-ordered-migrations";

export type ResolveMigrationsResult =
  | { ok: true; migrations: DiscoveredMigration[] }
  | { ok: false; message: string; exitCode: number };

function knownMigrationTokensMessage(
  modules: readonly DiscoveredMigration[],
  allToken: string,
): string {
  return [...modules.map((m) => m.id), allToken].join(", ");
}

function resolveFromTargetsFlag(
  operation: MigrationOperationConfig,
  modules: readonly DiscoveredMigration[],
  targetsFromArgs: string[] | undefined,
): ResolveMigrationsResult | { ok: true; migrations: DiscoveredMigration[] } {
  const order = getOrderedTargetIds(operation);
  if (targetsFromArgs !== undefined) {
    for (const token of targetsFromArgs) {
      const normalized = rejectCompoundTargetToken(token);
      if (!normalized.ok) {
        return { ok: false, exitCode: 1, message: normalized.message };
      }
    }
  }
  const picked =
    targetsFromArgs === undefined
      ? [...order]
      : resolveOrderedSelection(
          targetsFromArgs,
          order,
          operation.syntheticAllToken,
        );
  return { ok: true, migrations: resolveMigrationsByIds(modules, picked) };
}

type ResolveMigrationIdResult =
  | { ok: true; token: string }
  | { ok: false; message: string; exitCode: number };

function resolveMigrationIdToken(
  modules: readonly DiscoveredMigration[],
  token: string,
  allToken: string,
): ResolveMigrationIdResult {
  const normalized = rejectCompoundTargetToken(token);
  if (!normalized.ok) {
    return { ok: false, exitCode: 1, message: normalized.message };
  }
  if (normalized.token === allToken) {
    return { ok: true, token: allToken };
  }
  if (modules.some((m) => m.id === normalized.token)) {
    return { ok: true, token: normalized.token };
  }
  return { ok: true, token: normalized.token };
}

export function resolveMigrationsFromFlags(
  operation: MigrationOperationConfig,
  modules: readonly DiscoveredMigration[],
  migrationId: string | undefined,
  flags: MigrationCommandFlags,
): ResolveMigrationsResult {
  const orderedIds = getOrderedTargetIds(operation);
  const targetsFromArgs = parseTargetsArg(flags.targets);

  if (migrationId) {
    const resolvedMigrationId = resolveMigrationIdToken(
      modules,
      migrationId,
      operation.allToken,
    );
    if (!resolvedMigrationId.ok) {
      return resolvedMigrationId;
    }
    if (resolvedMigrationId.token === operation.allToken) {
      for (const id of findMissingOrderedIds(modules, orderedIds)) {
        p.log.warn(
          `Ordered ${operation.kind} target "${id}" is not registered; skipping.`,
        );
      }
      const migrations = resolveMigrationsByIds(modules, orderedIds);
      if (migrations.length === 0) {
        return {
          ok: false,
          exitCode: 1,
          message: `${operation.allToken}: no registered ${operation.kind} targets matched.`,
        };
      }
      return { ok: true, migrations };
    }
    const selected = modules.find((m) => m.id === resolvedMigrationId.token);
    if (!selected) {
      return {
        ok: false,
        exitCode: 1,
        message: `Unknown migration "${migrationId}". Available migrations: ${knownMigrationTokensMessage(modules, operation.allToken)}`,
      };
    }
    return { ok: true, migrations: [selected] };
  }

  if (targetsFromArgs !== undefined) {
    const resolved = resolveFromTargetsFlag(
      operation,
      modules,
      targetsFromArgs,
    );
    if (!resolved.ok) {
      return resolved;
    }
    if (resolved.migrations.length === 0) {
      return {
        ok: false,
        exitCode: 1,
        message: `No matching ${operation.kind} targets. Available targets: ${operation.orderedTargets.join(", ")}`,
      };
    }
    return { ok: true, migrations: resolved.migrations };
  }

  return {
    ok: false,
    exitCode: 1,
    message: "No migration or targets specified.",
  };
}
