import { createReadStream } from "node:fs";

import { sanityImport } from "@sanity/import";

import { countNdjsonLines } from "#/etl/count-ndjson-lines";
import type { ImportSkippedAsset } from "#/workflow/activity-contracts";
import { resolveImportSkippedAssets } from "#/sanity/resolve-import-skipped-assets";
import { createSanityMigrationClient } from "#/sanity/sanity-migration-client";

export type ImportNdjsonToSanityProgress = {
  step: string;
  current?: number;
  total?: number;
};

export type ImportNdjsonToSanityOptions = {
  dryRun: boolean;
  onProgress?: (progress: ImportNdjsonToSanityProgress) => void;
  onDryRunCount?: (documentCount: number) => void;
};

export type ImportNdjsonToSanityResult = {
  importedDocCount: number;
  warnings: readonly { message: string }[];
  skippedAssets: readonly ImportSkippedAsset[];
  imageAssetCount: number;
};

export async function importNdjsonFileToSanity(
  filePath: string,
  options: ImportNdjsonToSanityOptions,
): Promise<ImportNdjsonToSanityResult> {
  if (filePath.length === 0) {
    return {
      importedDocCount: 0,
      warnings: [],
      skippedAssets: [],
      imageAssetCount: 0,
    };
  }

  if (options.dryRun) {
    const importedDocCount = await countNdjsonLines(filePath);
    options.onDryRunCount?.(importedDocCount);
    return {
      importedDocCount,
      warnings: [],
      skippedAssets: [],
      imageAssetCount: 0,
    };
  }

  const client = createSanityMigrationClient();
  const input = createReadStream(filePath);

  const { numDocs, warnings } = await sanityImport(input, {
    client,
    operation: "createOrReplace",
    allowFailingAssets: true,
    onProgress: options.onProgress,
  });

  const { skippedAssets, imageAssetCount } = await resolveImportSkippedAssets(
    warnings,
    filePath,
  );

  return {
    importedDocCount: numDocs,
    warnings,
    skippedAssets,
    imageAssetCount,
  };
}
