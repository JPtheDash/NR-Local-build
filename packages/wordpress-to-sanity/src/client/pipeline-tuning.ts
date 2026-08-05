export const DEFAULT_CHUNK_SIZE = 10_000;
export const DEFAULT_PARALLELISM = 4;

export const MAX_CHUNK_SIZE = 50_000;
export const MAX_PARALLELISM = 16;

export type PipelineTuning = {
  /** Posts per extract batch. */
  chunkSize: number;
  /** Maximum extract chunks processed in parallel. */
  parallelism: number;
};

function clampToDefault(
  value: number | undefined,
  max: number,
  fallback: number,
): number {
  if (value === undefined || !Number.isInteger(value)) {
    return fallback;
  }
  if (value < 1 || value > max) {
    return fallback;
  }
  return value;
}

export function resolveChunkSize(value: number | undefined): number {
  return clampToDefault(value, MAX_CHUNK_SIZE, DEFAULT_CHUNK_SIZE);
}

export function resolveParallelism(value: number | undefined): number {
  return clampToDefault(value, MAX_PARALLELISM, DEFAULT_PARALLELISM);
}
