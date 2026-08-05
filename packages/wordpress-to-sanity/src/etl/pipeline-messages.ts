export type EtlPipelineStage = "extract" | "transform" | "import";

export type ImportDisplayPhase = "documents" | "images";

type PipelineMessageBase = {
  stage: EtlPipelineStage;
  label: string;
};

type PipelineInProgress = PipelineMessageBase;

const PIPELINE_EMOJI = {
  extract: "📥",
  transform: "⚙️",
  import: "💾",
  images: "🖼️ ",
  dryRun: "🧪",
  failed: "❌",
  success: "✅",
} as const;

const STAGE_VERB: Record<EtlPipelineStage, string> = {
  extract: "Extracting",
  transform: "Transforming",
  import: "Importing",
};

const STAGE_IN_PROGRESS: Record<
  EtlPipelineStage,
  { emoji: string; message: (label: string) => string }
> = {
  extract: {
    emoji: PIPELINE_EMOJI.extract,
    message: (label) => `${STAGE_VERB.extract} ${label}`,
  },
  transform: {
    emoji: PIPELINE_EMOJI.transform,
    message: (label) => `${STAGE_VERB.transform} ${label}`,
  },
  import: {
    emoji: PIPELINE_EMOJI.import,
    message: (label) => `${STAGE_VERB.import} ${label}`,
  },
};

const IMPORT_IMAGES_IN_PROGRESS = {
  emoji: PIPELINE_EMOJI.images,
  message: (label: string) => `Uploading ${label} images`,
} as const;

const STAGE_COMPLETE: Record<
  EtlPipelineStage,
  { emoji: string; message: (count: string, label: string) => string }
> = {
  extract: {
    emoji: PIPELINE_EMOJI.extract,
    message: (count, label) => `Extracted ${count} ${label}`,
  },
  transform: {
    emoji: PIPELINE_EMOJI.transform,
    message: (count, label) => `Transformed ${count} ${label}`,
  },
  import: {
    emoji: PIPELINE_EMOJI.import,
    message: (count, label) => `Imported ${count} ${label} records`,
  },
};

const DRY_RUN = {
  emoji: PIPELINE_EMOJI.dryRun,
  prefix: "[Dry Run]",
} as const;

const DRY_RUN_IN_PROGRESS = {
  message: (label: string) => `Importing ${label}`,
} as const;

const IMPORT_DRY_RUN_COMPLETE = {
  message: (count: string, label: string) => `Would import ${count} ${label}`,
} as const;

const STAGE_FAILED: Record<
  EtlPipelineStage,
  { emoji: string; message: (label: string) => string }
> = {
  extract: {
    emoji: PIPELINE_EMOJI.failed,
    message: (label) => `Failed to extract ${label}`,
  },
  transform: {
    emoji: PIPELINE_EMOJI.failed,
    message: (label) => `Failed to transform ${label}`,
  },
  import: {
    emoji: PIPELINE_EMOJI.failed,
    message: (label) => `Failed to import ${label}`,
  },
};

const RUN_OUTRO = {
  apply: {
    emoji: PIPELINE_EMOJI.success,
    message: "Migration completed successfully",
  },
  dryRun: {
    emoji: PIPELINE_EMOJI.dryRun,
    message: "Dry run completed",
  },
} as const;

export type ProgressUnit = "documents" | "assets" | "records";

function formatCount(count: number): string {
  return count.toLocaleString("en-US");
}

function formatProgressPercent(processed: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.round((Math.min(processed, total) / total) * 100);
}

function formatProgressCountSuffix(opts: {
  processed: number;
  total: number;
  unit: ProgressUnit;
}): string {
  const countPart = `${formatCount(opts.processed)}/${formatCount(opts.total)} ${opts.unit}`;
  const percent = formatProgressPercent(opts.processed, opts.total);
  return `(${countPart}, ${percent}%)`;
}

function formatLabeledProgressAction(opts: {
  verb: string;
  label: string;
  processed: number;
  total: number;
  unit: ProgressUnit;
}): string {
  if (opts.total <= 0) {
    return `${opts.verb} ${opts.label}`;
  }
  return `${opts.verb} ${opts.label} ${formatProgressCountSuffix({
    processed: opts.processed,
    total: opts.total,
    unit: opts.unit,
  })}`;
}

function resolveImportProgressUnit(
  stage: EtlPipelineStage,
  importPhase: ImportDisplayPhase | undefined,
): ProgressUnit {
  if (stage === "import" && importPhase === "images") {
    return "assets";
  }
  if (stage === "import" || stage === "transform") {
    return "documents";
  }
  return "records";
}

function formatDryRunMessage(text: string): string {
  return formatPipelineMessage(DRY_RUN.emoji, `${DRY_RUN.prefix} ${text}`);
}

/** Visible gap between emoji and following text (some terminals collapse one space after emoji). */
function formatPipelineMessage(emoji: string, text: string): string {
  return `${emoji}  ${text}`;
}

function importInProgress(
  label: string,
  importPhase: ImportDisplayPhase | undefined,
): { emoji: string; message: string } {
  if (importPhase === "images") {
    return {
      emoji: IMPORT_IMAGES_IN_PROGRESS.emoji,
      message: IMPORT_IMAGES_IN_PROGRESS.message(label),
    };
  }
  const stage = STAGE_IN_PROGRESS.import;
  return { emoji: stage.emoji, message: stage.message(label) };
}

function stageComplete(
  stage: EtlPipelineStage,
  count: number,
  label: string,
): { emoji: string; message: string } {
  const config = STAGE_COMPLETE[stage];
  return {
    emoji: config.emoji,
    message: config.message(formatCount(count), label),
  };
}

export function getCompletionStage(hasLoadPipeline: boolean): EtlPipelineStage {
  if (hasLoadPipeline) {
    return "import";
  }
  return "extract";
}

export function getCompletionCount(
  stage: EtlPipelineStage,
  counts: {
    extractedItemCount: number;
    transformedDocCount: number;
    importedDocCount: number;
  },
): number {
  switch (stage) {
    case "import":
      return counts.importedDocCount;
    case "transform":
      return counts.transformedDocCount;
    case "extract":
      return counts.extractedItemCount;
    default: {
      const unreachable: never = stage;
      return unreachable;
    }
  }
}

export function formatPlanningInProgress(label: string): string {
  return `Planning ${label}`;
}

export function formatGenericMigrationInProgress(label: string): string {
  return `Running ${label}`;
}

export function formatDryRunMigrationInProgress(label: string): string {
  return formatDryRunMessage(DRY_RUN_IN_PROGRESS.message(label));
}

function formatPipelineInProgress(
  opts: PipelineInProgress & {
    importPhase?: ImportDisplayPhase;
  },
): string {
  const { stage, label, importPhase } = opts;
  if (stage === "import") {
    const { emoji, message } = importInProgress(label, importPhase);
    return formatPipelineMessage(emoji, message);
  }
  const config = STAGE_IN_PROGRESS[stage];
  return formatPipelineMessage(config.emoji, config.message(label));
}

export function formatPipelineInProgressWithCount(
  opts: PipelineInProgress & {
    processed: number;
    total: number;
    importPhase?: ImportDisplayPhase;
  },
): string {
  const { processed, total, stage, label, importPhase } = opts;
  if (total <= 0) {
    return formatPipelineInProgress({ stage, label, importPhase });
  }
  const unit = resolveImportProgressUnit(stage, importPhase);
  if (stage === "import" && importPhase === "images") {
    return formatPipelineMessage(
      IMPORT_IMAGES_IN_PROGRESS.emoji,
      formatLabeledProgressAction({
        verb: "Uploading",
        label,
        processed,
        total,
        unit,
      }),
    );
  }
  const config = STAGE_IN_PROGRESS[stage];
  return formatPipelineMessage(
    config.emoji,
    formatLabeledProgressAction({
      verb: STAGE_VERB[stage],
      label,
      processed,
      total,
      unit,
    }),
  );
}

export function formatImportImagesUploaded(
  count: number,
  label: string,
): string {
  return formatPipelineMessage(
    PIPELINE_EMOJI.images,
    `Uploaded ${formatCount(count)} ${label} images`,
  );
}

export function formatPipelineRunComplete(opts: {
  stage: EtlPipelineStage;
  count: number;
  label: string;
  dryRun: boolean;
}): string {
  const { stage, count, label, dryRun } = opts;
  if (dryRun && stage === "import") {
    return formatDryRunMessage(
      IMPORT_DRY_RUN_COMPLETE.message(formatCount(count), label),
    );
  }
  const { emoji, message } = stageComplete(stage, count, label);
  return formatPipelineMessage(emoji, message);
}

export function formatPipelineFailed(opts: PipelineMessageBase): string {
  const { stage, label } = opts;
  const config = STAGE_FAILED[stage];
  return formatPipelineMessage(config.emoji, config.message(label));
}

export function formatCleanupInProgress(label: string): string {
  return formatPipelineMessage("🧹", `Cleaning up ${label}`);
}

export function formatCleanupPlanningInProgress(
  label: string,
  dryRun = false,
): string {
  const text = `Planning ${label} cleanup`;
  if (dryRun) {
    return formatDryRunMessage(text);
  }
  return formatPipelineMessage("🧹", text);
}

export function formatCleanupDocumentsInProgress(label: string): string {
  return formatPipelineMessage("🧹", `Cleaning up ${label}`);
}

function formatCleanupProgressMessage(opts: {
  label: string;
  processed: number;
  total: number;
  unit: ProgressUnit;
  dryRun?: boolean;
}): string {
  const text = formatLabeledProgressAction({
    verb: "Cleaning up",
    label: opts.label,
    processed: opts.processed,
    total: opts.total,
    unit: opts.unit,
  });
  if (opts.dryRun) {
    return formatDryRunMessage(text);
  }
  return formatPipelineMessage("🧹", text);
}

export function formatCleanupDocumentsWithCount(opts: {
  label: string;
  processed: number;
  total: number;
  dryRun?: boolean;
}): string {
  return formatCleanupProgressMessage({
    ...opts,
    unit: "documents",
  });
}

export function formatCleanupAssetsInProgress(label: string): string {
  return formatPipelineMessage("🧹", `Cleaning up ${label}`);
}

export function formatCleanupAssetsWithCount(opts: {
  label: string;
  processed: number;
  total: number;
  dryRun?: boolean;
}): string {
  return formatCleanupProgressMessage({
    ...opts,
    unit: "assets",
  });
}

export function formatCleanupComplete(count: number, label: string): string {
  return formatPipelineMessage(
    "🧹",
    `Removed ${formatCount(count)} ${label} records`,
  );
}

export function formatCleanupAssetsComplete(
  count: number,
  label: string,
): string {
  return formatPipelineMessage(
    "🧹",
    `Removed ${formatCount(count)} ${label} assets`,
  );
}

export function formatCleanupDryRunComplete(
  count: number,
  label: string,
): string {
  return formatDryRunMessage(
    `Would remove ${formatCount(count)} ${label} records`,
  );
}

export function formatCleanupDryRunAssetsComplete(
  count: number,
  label: string,
): string {
  return formatDryRunMessage(
    `Would remove ${formatCount(count)} ${label} assets`,
  );
}

export function formatMigrationRunOutro(apply: boolean): string {
  if (apply) {
    const config = RUN_OUTRO.apply;
    return formatPipelineMessage(config.emoji, config.message);
  }
  const config = RUN_OUTRO.dryRun;
  return formatPipelineMessage(config.emoji, config.message);
}

export function formatMigrationRunFailureOutro(): string {
  return formatPipelineMessage(PIPELINE_EMOJI.failed, "Migration failed");
}

const SKIPPED_IMPORT_ASSET_HEADER = "[import] Skipped image for";

const SKIPPED_IMPORT_ASSET_DETAIL_INDENT = "        ";

function formatSkippedImportAssetDetailLine(asset: {
  slug: string;
  imageUrl: string;
}): string {
  return `${SKIPPED_IMPORT_ASSET_DETAIL_INDENT}${asset.slug}: ${asset.imageUrl}`;
}

function formatSkippedImportAssetLogLines(
  assets: readonly { slug: string; imageUrl: string }[],
): readonly string[] {
  if (assets.length === 0) {
    return [];
  }
  return [
    SKIPPED_IMPORT_ASSET_HEADER,
    ...assets.map((asset) => formatSkippedImportAssetDetailLine(asset)),
  ];
}

export function formatSkippedImportAssetsBlock(
  assets: readonly { slug: string; imageUrl: string }[],
): string | undefined {
  const lines = formatSkippedImportAssetLogLines(assets);
  if (lines.length === 0) {
    return undefined;
  }
  return lines.join("\n");
}
