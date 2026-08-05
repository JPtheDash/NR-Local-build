import * as p from "@clack/prompts";
import { isCancel } from "@clack/prompts";

import type { DiscoveredMigration } from "#/cli/discover-migration-modules";
import {
  CLI_OPERATIONS,
  type MigrationOperationConfig,
  type MigrationOperationKind,
} from "#/cli/migration-operation";
import { getActiveMigrationClient } from "#/client/client-context";
import { notifyUserCancelledMigration } from "#/cli/migration-prod-guard";
import {
  findMissingOrderedIds,
  getOrderedTargetIds,
  resolveOrderedSelection,
} from "#/cli/resolve-ordered-migrations";

export function printSanityEnvNote(opts: {
  projectId: string;
  dataset: string;
  apiVersion: string;
}): void {
  p.note(
    `Project: ${opts.projectId}\nDataset: ${opts.dataset}\nAPI:     ${opts.apiVersion}`,
    "🎯 Sanity Environment",
  );
}

function formatTargetSelectionMessage(kind: MigrationOperationKind): string {
  const targetAction: Record<MigrationOperationKind, string> = {
    import: "import",
    cleanup: "clean up",
  };
  return `Select targets to ${targetAction[kind]}`;
}

function matchesTargetOptionFilter(
  search: string,
  option: { label?: string; hint?: string; value: string },
): boolean {
  const needle = search.trim().toLowerCase();
  if (needle.length === 0) {
    return true;
  }
  const parts = [option.label, option.hint, option.value]
    .filter((part): part is string => part !== undefined && part.length > 0)
    .map((part) => part.toLowerCase());
  return parts.some((part) => part.includes(needle));
}

export async function pickOperation(): Promise<
  MigrationOperationKind | undefined
> {
  const client = getActiveMigrationClient();
  const choice = await p.select({
    message: "What would you like to do?",
    options: CLI_OPERATIONS.map((kind) => {
      const op = client.getOperation(kind);
      return {
        value: kind,
        label: op.label,
        hint: op.hint,
      };
    }),
  });
  if (isCancel(choice)) {
    notifyUserCancelledMigration();
    return undefined;
  }
  return choice;
}

export async function pickTargetIds(
  operation: MigrationOperationConfig,
  modules: readonly DiscoveredMigration[],
): Promise<string[] | undefined> {
  if (modules.length === 0) {
    p.outro(operation.emptyModulesMessage);
    return undefined;
  }
  const order = getOrderedTargetIds(operation);
  const missing = findMissingOrderedIds(modules, order);
  for (const id of missing) {
    p.log.warn(`Ordered target "${id}" is not registered; skipping.`);
  }

  const choices: { value: string; label: string; hint?: string }[] = [
    {
      value: operation.syntheticAllToken,
      label: "All",
      hint: "Full ordered list",
    },
  ];
  for (const id of order) {
    const mod = modules.find((m) => m.id === id);
    if (!mod) {
      continue;
    }
    choices.push({
      value: id,
      label: mod.title,
      hint: mod.target,
    });
  }

  const picked = await p.autocompleteMultiselect({
    message: formatTargetSelectionMessage(operation.kind),
    options: choices,
    placeholder: "Type to filter...",
    required: true,
    filter: matchesTargetOptionFilter,
  });
  if (isCancel(picked)) {
    notifyUserCancelledMigration();
    return undefined;
  }
  if (!picked || picked.length === 0) {
    return [];
  }
  if (picked.includes(operation.syntheticAllToken) && picked.length > 1) {
    p.log.warn("“All” is selected — using the full ordered list only.");
  }
  return resolveOrderedSelection(picked, order, operation.syntheticAllToken);
}

/** Returns `true` for apply mode, `false` for dry run, or `undefined` if cancelled. */
export async function pickMigrationMode(): Promise<boolean | undefined> {
  const mode = await p.select({
    message: "Select mode",
    options: [
      {
        value: "dry-run",
        label: "Dry Run",
        hint: "Preview changes without applying them",
      },
      {
        value: "apply",
        label: "Apply Changes",
        hint: "Execute changes against the target environment",
      },
    ],
    initialValue: "dry-run",
  });
  if (isCancel(mode)) {
    notifyUserCancelledMigration();
    return undefined;
  }
  return mode === "apply";
}
