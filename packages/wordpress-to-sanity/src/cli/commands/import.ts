import { Command } from "@oclif/core";

import { getActiveMigrationClient } from "#/client/client-context";
import {
  isInteractiveMigrationSelection,
  migrationCommandArgs,
  migrationCommandFlags,
} from "#/cli/migration-command-flags";
import { runMigrationOperation } from "#/cli/run-migration-operation";

export default class Import extends Command {
  static override description = "Import content from WordPress into Sanity";

  static override examples = [
    "<%= config.bin %> import",
    "<%= config.bin %> import my-target",
    "<%= config.bin %> import --targets target-a,target-b",
    "<%= config.bin %> import --target my-target",
    "<%= config.bin %> import all --apply",
  ];

  static override flags = migrationCommandFlags;
  static override args = migrationCommandArgs;

  async run(): Promise<void> {
    const client = getActiveMigrationClient();
    const { args, flags } = await this.parse(Import);
    await runMigrationOperation({
      operation: client.getImportOperation(),
      migrationId: args.migration ?? flags.migration,
      flags,
      interactive: isInteractiveMigrationSelection(args, flags),
    });
  }
}
