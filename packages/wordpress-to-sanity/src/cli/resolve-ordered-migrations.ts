import type { DiscoveredMigration } from "./discover-migration-modules";
import type { MigrationOperationConfig } from "#/cli/migration-operation";

export function getOrderedTargetIds(
  operation: MigrationOperationConfig,
): readonly string[] {
  return operation.orderedTargets;
}

export function rejectCompoundTargetToken(
  token: string,
): { ok: true; token: string } | { ok: false; message: string } {
  if (!token.includes("/")) {
    return { ok: true, token };
  }
  const bare = token.split("/").pop() ?? token;
  return {
    ok: false,
    message: `Unknown migration "${token}". Use the target slug only (e.g. "${bare}").`,
  };
}

export function isPotentiallyDestructive(
  apply: boolean,
  operation: MigrationOperationConfig,
): boolean {
  if (operation.prodGuard.potentiallyDestructiveWhenDryRun) {
    return true;
  }
  return apply;
}

export function resolveOrderedSelection(
  selected: readonly string[],
  order: readonly string[],
  allToken: string,
): string[] {
  if (selected.includes(allToken)) {
    return [...order];
  }
  const indexById = new Map(order.map((id, i) => [id, i] as const));
  const unique = [...new Set(selected.filter((id) => id !== allToken))];
  return unique.sort((a, b) => {
    const ia = indexById.get(a);
    const ib = indexById.get(b);
    if (ia === undefined || ib === undefined) {
      return a.localeCompare(b);
    }
    return ia - ib;
  });
}

export function findMissingOrderedIds(
  discovered: readonly DiscoveredMigration[],
  orderedIds: readonly string[],
): string[] {
  const known = new Set(discovered.map((m) => m.id));
  return orderedIds.filter((id) => !known.has(id));
}

export function resolveMigrationsByIds(
  discovered: readonly DiscoveredMigration[],
  orderedIds: readonly string[],
): DiscoveredMigration[] {
  const byId = new Map(discovered.map((m) => [m.id, m] as const));
  const out: DiscoveredMigration[] = [];
  for (const id of orderedIds) {
    const m = byId.get(id);
    if (m) {
      out.push(m);
    }
  }
  return out;
}

export function parseTargetsArg(raw: string | undefined): string[] | undefined {
  if (raw === undefined || raw.trim() === "") {
    return undefined;
  }
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
