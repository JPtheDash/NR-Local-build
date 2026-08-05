import path from "node:path";

import { getAppRoot } from "#/client/client-context";
import type { ChunkPlan } from "#/workflow/chunk-plan";

export function assertSafeTargetSegment(target: string): void {
  if (target.length === 0 || /[/\\]|\.\./.test(target)) {
    throw new Error(`Invalid target segment "${target}"`);
  }
}

/** Path for chunk NDJSON under `data/<target>/`. */
export function resolveChunkNdjsonPath(
  target: string,
  chunk: ChunkPlan,
  subdir: "extracts" | "transforms",
  filenameSuffix: ".raw.ndjson" | ".final.ndjson",
): string {
  assertSafeTargetSegment(target);
  return path.join(
    getAppRoot(),
    "data",
    target,
    subdir,
    `${target}-${chunk.startCount}-${chunk.endCount}${filenameSuffix}`,
  );
}
