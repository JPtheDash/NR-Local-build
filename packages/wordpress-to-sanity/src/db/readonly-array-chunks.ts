export const DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE = 500;

export function chunkReadonlyArray<T>(
  items: readonly T[],
  batchSize: number = DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE,
): readonly (readonly T[])[] {
  if (batchSize < 1) {
    throw new Error(`batchSize must be >= 1 (got: ${batchSize})`);
  }
  if (items.length === 0) {
    return [];
  }
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    out.push(items.slice(i, i + batchSize));
  }
  return out;
}
