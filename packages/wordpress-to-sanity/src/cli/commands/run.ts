import { Command } from "@oclif/core";
import * as p from "@clack/prompts";

import { getActiveMigrationClient } from "#/client/client-context";
import { createDefaultMigrationCommandFlags } from "#/cli/migration-command-flags";
import { pickOperation, printSanityEnvNote } from "#/cli/interactive-prompts";
import { runMigrationOperation } from "#/cli/run-migration-operation";

export default class Run extends Command {
  static override description = "Launch the migration workflow interactively";

  static override examples = ["<%= config.bin %>"];

  async run(): Promise<void> {
    await this.parse(Run);

    const client = getActiveMigrationClient();

    console.log("\n\n");
    p.intro("🏗️  Migration Tool (WordPress to Sanity)");
    const env = client.environment;
    printSanityEnvNote({
      projectId: env.sanity.projectId,
      dataset: env.sanity.dataset,
      apiVersion: env.sanity.apiVersion,
    });

    const kind = await pickOperation();
    if (kind === undefined) {
      return;
    }

    await runMigrationOperation({
      operation: client.getOperation(kind),
      migrationId: undefined,
      flags: createDefaultMigrationCommandFlags(),
      interactive: true,
      showIntro: false,
    });
  }
}
