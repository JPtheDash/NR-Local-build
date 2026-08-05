import { readNdjsonLines } from "#/etl/read-ndjson-lines";

/** Counts non-empty NDJSON lines — used in dry run instead of calling `@sanity/import`. */
export async function countNdjsonLines(filePath: string): Promise<number> {
  let count = 0;

  for await (const line of readNdjsonLines(filePath)) {
    if (line.trim().length > 0) {
      count += 1;
    }
  }

  return count;
}
