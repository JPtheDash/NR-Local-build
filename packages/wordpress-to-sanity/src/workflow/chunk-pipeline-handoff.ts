import type { WpExtractItem } from "#/db/wp-extract-output";

type ChunkHandoff = {
  extractItems: WpExtractItem[];
};

const handoffByChunkWorkflowId = new Map<string, ChunkHandoff>();

export function clearChunkHandoff(chunkWorkflowId: string): void {
  handoffByChunkWorkflowId.delete(chunkWorkflowId);
}

export function appendExtractedItems(
  chunkWorkflowId: string,
  items: readonly WpExtractItem[],
): void {
  if (items.length === 0) {
    return;
  }
  const entry = handoffByChunkWorkflowId.get(chunkWorkflowId) ?? {
    extractItems: [],
  };
  entry.extractItems.push(...items);
  handoffByChunkWorkflowId.set(chunkWorkflowId, entry);
}

export function getExtractedItems(
  chunkWorkflowId: string,
): readonly WpExtractItem[] {
  return handoffByChunkWorkflowId.get(chunkWorkflowId)?.extractItems ?? [];
}
