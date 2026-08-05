import {
  formatImportImagesUploaded,
  formatSkippedImportAssetsBlock,
} from "#/etl/pipeline-messages";
import type { ImportSkippedAsset } from "#/workflow/activity-contracts";

export type LogImportCompletionSummaryOptions = {
  step: (message: string) => void;
  warn: (message: string) => void;
  label: string;
  imageAssetCount: number;
  skippedAssets: readonly ImportSkippedAsset[];
};

export function logImportCompletionSummary(
  options: LogImportCompletionSummaryOptions,
): void {
  const { step, warn, label, imageAssetCount, skippedAssets } = options;
  const uploadedCount = Math.max(0, imageAssetCount - skippedAssets.length);

  if (imageAssetCount > 0) {
    step(formatImportImagesUploaded(uploadedCount, label));
  }

  const skippedBlock = formatSkippedImportAssetsBlock(skippedAssets);
  if (skippedBlock !== undefined) {
    warn(skippedBlock);
  }
}
