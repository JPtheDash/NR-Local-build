import type { Client } from "@temporalio/client";
import { WorkflowNotFoundError } from "@temporalio/client";

import type {
  EtlPipelineStage,
  ImportDisplayPhase,
} from "#/etl/pipeline-messages";
import {
  formatGenericMigrationInProgress,
  formatPipelineInProgressWithCount,
  formatPlanningInProgress,
} from "#/etl/pipeline-messages";
import { buildChunkPlan } from "#/workflow/chunk-plan";
import { getChunkImportProgress } from "#/workflow/chunk-import-progress-store";
import {
  isSanityDocumentImportStep,
  scaleChunkImportItemProgress,
} from "#/sanity/import-progress-phase";
import type {
  ChunkPipelineStage,
  ChunkWorkflowResult,
} from "#/workflow/workflows";
import {
  chunkMigrationWorkflow,
  chunkPipelineStageQuery,
  migrationProgressQuery,
} from "#/workflow/workflows";

export const PIPELINE_PROGRESS_POLL_MS = 800;

const STAGE_ORDER: Record<EtlPipelineStage, number> = {
  extract: 0,
  transform: 1,
  import: 2,
};

function isEtlPipelineStage(
  stage: ChunkPipelineStage,
): stage is EtlPipelineStage {
  return stage === "extract" || stage === "transform" || stage === "import";
}

type ChunkStageSnapshot = {
  chunkIndex: number;
  stage: ChunkPipelineStage | undefined;
  executionStatus: "not_started" | "running" | "completed" | "failed";
};

export type LivePipelineDisplay =
  | { kind: "planning" }
  | {
      kind: "stage";
      stage: EtlPipelineStage;
      processed: number;
      total: number;
      importPhase?: ImportDisplayPhase;
    }
  | { kind: "generic" };

function latestPipelineStage(
  stages: readonly EtlPipelineStage[],
): EtlPipelineStage {
  let latest: EtlPipelineStage = "extract";
  let maxOrder = STAGE_ORDER.extract;
  for (const stage of stages) {
    const order = STAGE_ORDER[stage];
    if (order > maxOrder) {
      maxOrder = order;
      latest = stage;
    }
  }
  return latest;
}

function chunkWorkflowId(parentWorkflowId: string, chunkIndex: number): string {
  return `${parentWorkflowId}-chunk-${chunkIndex}`;
}

function itemCountForChunk(
  chunkIndex: number,
  totalCount: number,
  batchSize: number,
): number {
  const plan = buildChunkPlan({
    chunkIndex,
    batchSize,
    totalCount,
    idMin: 0,
    idMax: 0,
  });
  return plan.endCount - plan.startCount + 1;
}

async function describeChunkExecutionStatus(
  client: Client,
  parentWorkflowId: string,
  chunkIndex: number,
): Promise<ChunkStageSnapshot["executionStatus"]> {
  try {
    const handle = client.workflow.getHandle(
      chunkWorkflowId(parentWorkflowId, chunkIndex),
    );
    const name = (await handle.describe()).status.name;
    if (name === "RUNNING") {
      return "running";
    }
    if (name === "COMPLETED") {
      return "completed";
    }
    if (name === "FAILED" || name === "TERMINATED" || name === "TIMED_OUT") {
      return "failed";
    }
    return "not_started";
  } catch (err) {
    if (err instanceof WorkflowNotFoundError) {
      return "not_started";
    }
    return "not_started";
  }
}

async function queryChunkStage(
  client: Client,
  parentWorkflowId: string,
  chunkIndex: number,
): Promise<ChunkPipelineStage | undefined> {
  try {
    const handle = client.workflow.getHandle(
      chunkWorkflowId(parentWorkflowId, chunkIndex),
    );
    return await handle.query(chunkPipelineStageQuery);
  } catch {
    return undefined;
  }
}

async function fetchChunkResult(
  client: Client,
  parentWorkflowId: string,
  chunkIndex: number,
  chunkResultCache: Map<number, ChunkWorkflowResult>,
): Promise<ChunkWorkflowResult | undefined> {
  const cached = chunkResultCache.get(chunkIndex);
  if (cached !== undefined) {
    return cached;
  }
  try {
    const handle = client.workflow.getHandle<typeof chunkMigrationWorkflow>(
      chunkWorkflowId(parentWorkflowId, chunkIndex),
    );
    const result = await handle.result();
    chunkResultCache.set(chunkIndex, result);
    return result;
  } catch {
    return undefined;
  }
}

async function resolveChunkSnapshots(
  client: Client,
  parentWorkflowId: string,
  chunkCount: number,
): Promise<ChunkStageSnapshot[]> {
  return Promise.all(
    Array.from({ length: chunkCount }, async (_, chunkIndex) => {
      const executionStatus = await describeChunkExecutionStatus(
        client,
        parentWorkflowId,
        chunkIndex,
      );
      const stage =
        executionStatus === "running" || executionStatus === "completed"
          ? await queryChunkStage(client, parentWorkflowId, chunkIndex)
          : undefined;
      return { chunkIndex, stage, executionStatus };
    }),
  );
}

function processedCountForChunk(
  result: ChunkWorkflowResult,
  displayStage: EtlPipelineStage,
): number {
  if (displayStage === "import") {
    return result.importedDocCount ?? result.transform?.totalItemCount ?? 0;
  }
  if (displayStage === "transform") {
    return result.transform?.totalItemCount ?? result.itemCount;
  }
  return result.itemCount;
}

async function countProcessedEntries(
  client: Client,
  parentWorkflowId: string,
  snapshots: readonly ChunkStageSnapshot[],
  displayStage: EtlPipelineStage,
  totalCount: number,
  batchSize: number,
  chunkResultCache: Map<number, ChunkWorkflowResult>,
  importPhase?: ImportDisplayPhase,
): Promise<number> {
  if (displayStage === "import" && importPhase === "images") {
    return countProcessedImportImages(parentWorkflowId, snapshots);
  }

  const ordered = [...snapshots].sort(
    (left, right) => left.chunkIndex - right.chunkIndex,
  );
  let processed = 0;

  for (const snapshot of ordered) {
    const chunkSize = itemCountForChunk(
      snapshot.chunkIndex,
      totalCount,
      batchSize,
    );

    if (snapshot.executionStatus === "completed") {
      const result = await fetchChunkResult(
        client,
        parentWorkflowId,
        snapshot.chunkIndex,
        chunkResultCache,
      );
      if (result !== undefined) {
        processed += processedCountForChunk(result, displayStage);
        continue;
      }
    }

    if (
      snapshot.executionStatus === "running" &&
      displayStage === "import" &&
      snapshot.stage === "import"
    ) {
      const liveProgress = getChunkImportProgress(
        chunkWorkflowId(parentWorkflowId, snapshot.chunkIndex),
      );
      if (liveProgress !== undefined) {
        if (isSanityDocumentImportStep(liveProgress.step)) {
          processed += scaleChunkImportItemProgress(liveProgress, chunkSize);
        } else {
          processed += chunkSize;
        }
        continue;
      }
    }

    if (snapshot.stage === "done" && snapshot.executionStatus === "running") {
      processed += chunkSize;
    }
  }

  return Math.min(processed, totalCount);
}

function countProcessedImportImages(
  parentWorkflowId: string,
  snapshots: readonly ChunkStageSnapshot[],
): number {
  let processed = 0;

  for (const snapshot of snapshots) {
    if (snapshot.executionStatus !== "running" || snapshot.stage !== "import") {
      continue;
    }

    const liveProgress = getChunkImportProgress(
      chunkWorkflowId(parentWorkflowId, snapshot.chunkIndex),
    );
    if (
      liveProgress === undefined ||
      isSanityDocumentImportStep(liveProgress.step)
    ) {
      continue;
    }

    processed += liveProgress.current;
  }

  return processed;
}

function totalImportImagesInProgress(
  parentWorkflowId: string,
  snapshots: readonly ChunkStageSnapshot[],
): number {
  let total = 0;

  for (const snapshot of snapshots) {
    if (snapshot.executionStatus !== "running" || snapshot.stage !== "import") {
      continue;
    }

    const liveProgress = getChunkImportProgress(
      chunkWorkflowId(parentWorkflowId, snapshot.chunkIndex),
    );
    if (
      liveProgress === undefined ||
      isSanityDocumentImportStep(liveProgress.step) ||
      liveProgress.total <= 0
    ) {
      continue;
    }

    total += liveProgress.total;
  }

  return total;
}

function importDisplayPhase(
  parentWorkflowId: string,
  snapshots: readonly ChunkStageSnapshot[],
): ImportDisplayPhase {
  const runningImport = snapshots.filter(
    (snapshot) =>
      snapshot.executionStatus === "running" && snapshot.stage === "import",
  );

  if (runningImport.length === 0) {
    return "documents";
  }

  for (const snapshot of runningImport) {
    const liveProgress = getChunkImportProgress(
      chunkWorkflowId(parentWorkflowId, snapshot.chunkIndex),
    );
    if (
      liveProgress === undefined ||
      isSanityDocumentImportStep(liveProgress.step)
    ) {
      return "documents";
    }
  }

  return "images";
}

export async function resolveLivePipelineDisplay(
  client: Client,
  parentWorkflowId: string,
  options: {
    hasLoadPipeline: boolean;
    chunkResultCache: Map<number, ChunkWorkflowResult>;
  },
): Promise<LivePipelineDisplay> {
  try {
    const parentHandle = client.workflow.getHandle(parentWorkflowId);
    const progress = await parentHandle.query(migrationProgressQuery);

    if (progress.phase === "planning") {
      return { kind: "planning" };
    }

    const snapshots = await resolveChunkSnapshots(
      client,
      parentWorkflowId,
      progress.chunkCount,
    );
    const activeSnapshots = snapshots.filter(
      (snapshot) =>
        snapshot.executionStatus === "running" &&
        snapshot.stage !== undefined &&
        isEtlPipelineStage(snapshot.stage),
    );

    const activeStages = activeSnapshots
      .map((snapshot) => snapshot.stage)
      .filter(
        (stage): stage is EtlPipelineStage =>
          stage !== undefined && isEtlPipelineStage(stage),
      );

    const displayStage =
      activeStages.length === 0
        ? options.hasLoadPipeline
          ? "import"
          : "extract"
        : options.hasLoadPipeline
          ? latestPipelineStage(activeStages)
          : (activeStages[0] ?? "extract");

    const importPhase =
      displayStage === "import"
        ? importDisplayPhase(parentWorkflowId, snapshots)
        : undefined;

    const processed = await countProcessedEntries(
      client,
      parentWorkflowId,
      snapshots,
      displayStage,
      progress.totalCount,
      progress.batchSize,
      options.chunkResultCache,
      importPhase,
    );

    const total =
      displayStage === "import" && importPhase === "images"
        ? Math.max(totalImportImagesInProgress(parentWorkflowId, snapshots), 1)
        : progress.totalCount;

    return {
      kind: "stage",
      stage: displayStage,
      processed,
      total,
      ...(importPhase !== undefined ? { importPhase } : {}),
    };
  } catch {
    return { kind: "generic" };
  }
}

export function formatLivePipelineMessage(
  display: LivePipelineDisplay,
  label: string,
): string {
  if (display.kind === "planning") {
    return formatPlanningInProgress(label);
  }
  if (display.kind === "stage") {
    return formatPipelineInProgressWithCount({
      stage: display.stage,
      label,
      processed: display.processed,
      total: display.total,
      ...(display.importPhase !== undefined
        ? { importPhase: display.importPhase }
        : {}),
    });
  }
  return formatGenericMigrationInProgress(label);
}

export function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
