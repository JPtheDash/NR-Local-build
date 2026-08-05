export type ChunkImportProgress = {
  current: number;
  total: number;
  step: string;
};

const importProgressByChunkWorkflowId = new Map<string, ChunkImportProgress>();

export function clearChunkImportProgress(chunkWorkflowId: string): void {
  importProgressByChunkWorkflowId.delete(chunkWorkflowId);
}

export function setChunkImportProgress(
  chunkWorkflowId: string,
  progress: ChunkImportProgress,
): void {
  importProgressByChunkWorkflowId.set(chunkWorkflowId, progress);
}

export function getChunkImportProgress(
  chunkWorkflowId: string,
): ChunkImportProgress | undefined {
  return importProgressByChunkWorkflowId.get(chunkWorkflowId);
}
