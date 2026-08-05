export type CleanupChunkProgress = {
  current: number;
  total: number;
};

export type CleanupAssetProgress = {
  current: number;
  total: number;
};

const chunkProgressByWorkflowId = new Map<string, CleanupChunkProgress>();
const assetProgressByWorkflowId = new Map<string, CleanupAssetProgress>();

export function setCleanupChunkProgress(
  chunkWorkflowId: string,
  progress: CleanupChunkProgress,
): void {
  chunkProgressByWorkflowId.set(chunkWorkflowId, progress);
}

export function getCleanupChunkProgress(
  chunkWorkflowId: string,
): CleanupChunkProgress | undefined {
  return chunkProgressByWorkflowId.get(chunkWorkflowId);
}

export function clearCleanupChunkProgress(chunkWorkflowId: string): void {
  chunkProgressByWorkflowId.delete(chunkWorkflowId);
}

export function setCleanupAssetProgress(
  cleanupWorkflowId: string,
  progress: CleanupAssetProgress,
): void {
  assetProgressByWorkflowId.set(cleanupWorkflowId, progress);
}

export function getCleanupAssetProgress(
  cleanupWorkflowId: string,
): CleanupAssetProgress | undefined {
  return assetProgressByWorkflowId.get(cleanupWorkflowId);
}

export function clearCleanupAssetProgress(cleanupWorkflowId: string): void {
  assetProgressByWorkflowId.delete(cleanupWorkflowId);
}
