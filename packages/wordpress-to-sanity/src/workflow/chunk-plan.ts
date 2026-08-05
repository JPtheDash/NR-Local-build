import type { WpPostIdRange } from "#/db/wp-extract-posts";

export type ChunkPlan = WpPostIdRange & {
  index: number;
  startCount: number;
  endCount: number;
};

export function buildChunkPlan(args: {
  chunkIndex: number;
  batchSize: number;
  totalCount: number;
  idMin: number;
  idMax: number;
}): ChunkPlan {
  const startCount = args.chunkIndex * args.batchSize + 1;
  const endCount = Math.min(
    (args.chunkIndex + 1) * args.batchSize,
    args.totalCount,
  );
  return {
    index: args.chunkIndex,
    startCount,
    endCount,
    idMin: args.idMin,
    idMax: args.idMax,
  };
}

export function computeChunkCount(
  totalCount: number,
  batchSize: number,
): number {
  if (totalCount <= 0) {
    return 0;
  }
  return Math.ceil(totalCount / batchSize);
}
