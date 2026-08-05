import {
  importToSanity,
  type MigrationLoadInput,
  type MigrationLoadResult,
} from "@nr/wordpress-to-sanity/load";

export async function load(
  input: MigrationLoadInput,
): Promise<MigrationLoadResult> {
  return importToSanity(input);
}
