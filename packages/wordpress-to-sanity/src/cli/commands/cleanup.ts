import { Command } from "@oclif/core";

import { getActiveMigrationClient } from "#/client/client-context";
import {
  isInteractiveMigrationSelection,
  migrationCommandArgs,
  migrationCommandFlags,
} from "#/cli/migration-command-flags";
import { runMigrationOperation } from "#/cli/run-migration-operation";

export default class Cleanup extends Command {
  static override description =
    "Remove imported entries and assets for the given targets";

  static override examples = [
    "<%= config.bin %> cleanup",
    "<%= config.bin %> cleanup my-target",
    "<%= config.bin %> cleanup --targets my-target",
    "<%= config.bin %> cleanup all --apply",
  ];

  static override flags = migrationCommandFlags;
  static override args = migrationCommandArgs;

  async run(): Promise<void> {
    const client = getActiveMigrationClient();
    const { args, flags } = await this.parse(Cleanup);
    await runMigrationOperation({
      operation: client.getCleanupOperation(),
      migrationId: args.migration ?? flags.migration,
      flags,
      interactive: isInteractiveMigrationSelection(args, flags),
    });
  }
}
