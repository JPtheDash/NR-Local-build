import type { ImportSkippedAsset } from "#/workflow/activity-contracts";
import {
  importNdjsonFileToSanity,
  type ImportNdjsonToSanityProgress,
} from "#/sanity/import-ndjson-to-sanity";

export type MigrationLoadInput = {
  transformNdjsonPath: string;
  dryRun: boolean;
  onProgress?: (progress: ImportNdjsonToSanityProgress) => void;
  onDryRunCount?: (documentCount: number) => void;
};

export type MigrationLoadResult = {
  importedDocCount: number;
  skippedAssets: readonly ImportSkippedAsset[];
  imageAssetCount: number;
};

export async function importToSanity(
  input: MigrationLoadInput,
): Promise<MigrationLoadResult> {
  const { importedDocCount, skippedAssets, imageAssetCount } =
    await importNdjsonFileToSanity(input.transformNdjsonPath, {
      dryRun: input.dryRun,
      onProgress: input.onProgress,
      onDryRunCount: input.onDryRunCount,
    });

  return { importedDocCount, skippedAssets, imageAssetCount };
}
