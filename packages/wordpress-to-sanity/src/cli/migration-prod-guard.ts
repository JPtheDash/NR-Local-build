import * as p from "@clack/prompts";
import { isCancel } from "@clack/prompts";
import { z } from "zod";

const PRODUCTION_CLASS = new Set(["production", "prod", "master"]);

function isProductionClassDataset(dataset: string): boolean {
  return PRODUCTION_CLASS.has(dataset.trim().toLowerCase());
}

export function notifyUserCancelledMigration(): void {
  p.outro("👋 Migration cancelled.");
}

export function resolveSkipProdSafetyFromNpmConfig(): boolean {
  return z.coerce.boolean().parse(process.env.npm_config_confirm ?? false);
}

function formatProductionConfirmMessage(
  environmentId: string,
  destructive: boolean,
): string {
  if (destructive) {
    return `You're about to make destructive changes in production ("${environmentId}"). Continue?`;
  }
  return `You're about to modify a production environment ("${environmentId}"). Continue?`;
}

export async function enforceMigrationProdSafety(opts: {
  dataset: string;
  apply: boolean;
  potentiallyDestructive: boolean;
  destructiveInProduction: boolean;
  skipConfirm: boolean;
  interactive: boolean;
}): Promise<boolean> {
  if (!opts.apply && !opts.potentiallyDestructive) {
    return true;
  }
  if (!isProductionClassDataset(opts.dataset)) {
    return true;
  }
  if (opts.skipConfirm) {
    return true;
  }
  // Non-interactive runs (CI/scripts) must not block on a prompt — require
  // --confirm explicitly and fail fast otherwise.
  if (!opts.interactive) {
    p.outro(
      `Refusing to apply to production dataset "${opts.dataset}" non-interactively without --confirm. Re-run with --confirm.`,
    );
    process.exitCode = 1;
    return false;
  }
  const ok = await p.confirm({
    message: formatProductionConfirmMessage(
      opts.dataset,
      opts.destructiveInProduction,
    ),
    initialValue: false,
  });
  if (isCancel(ok) || !ok) {
    notifyUserCancelledMigration();
    return false;
  }
  return true;
}
