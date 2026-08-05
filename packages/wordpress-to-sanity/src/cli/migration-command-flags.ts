import { Args, Flags } from "@oclif/core";

export const migrationCommandFlags = {
  apply: Flags.boolean({
    description: "Run in apply mode (disable dry run)",
    default: false,
  }),
  "batch-size": Flags.integer({
    description:
      "Posts per extract batch (overrides the client tuning default)",
    min: 1,
  }),
  confirm: Flags.boolean({
    description: "Skip production dataset safety confirmation",
    default: false,
  }),
  limit: Flags.integer({
    description: "Maximum number of records to process",
    min: 1,
  }),
  migration: Flags.string({
    description: "Target slug (e.g. my-target, all)",
  }),
  "post-types": Flags.string({
    description:
      "Comma-separated WordPress post types to restrict extraction to (e.g. podcast,video); ignored by targets that aren't post-type-based",
  }),
  "max-parallel-chunks": Flags.integer({
    description:
      "Maximum parallel extract chunks (overrides the client tuning default)",
    min: 1,
  }),
  targets: Flags.string({
    description: "Comma-separated targets (e.g. target-a,target-b)",
    aliases: ["target"],
  }),
};

export const migrationCommandArgs = {
  migration: Args.string({
    required: false,
    description: "Target slug (e.g. my-target); same as --migration",
  }),
};

export type MigrationCommandFlags = {
  apply: boolean;
  "batch-size"?: number;
  confirm: boolean;
  limit?: number;
  migration?: string;
  "max-parallel-chunks"?: number;
  "post-types"?: string;
  targets?: string;
};

export type MigrationCommandArgs = {
  migration?: string;
};

export function isInteractiveMigrationSelection(
  args: MigrationCommandArgs,
  flags: MigrationCommandFlags,
): boolean {
  return (
    args.migration === undefined &&
    flags.migration === undefined &&
    flags.targets === undefined
  );
}

export function createDefaultMigrationCommandFlags(): MigrationCommandFlags {
  return {
    apply: false,
    confirm: false,
    "batch-size": 1000,
    "max-parallel-chunks": 10,
  };
}

export function parsePostTypesFlag(
  raw: string | undefined,
): readonly string[] | undefined {
  if (raw === undefined || raw.trim() === "") {
    return undefined;
  }
  const postTypes = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return postTypes.length > 0 ? postTypes : undefined;
}
