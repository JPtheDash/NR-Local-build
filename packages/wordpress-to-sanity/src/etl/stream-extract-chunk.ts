import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Pool } from "mysql2/promise";

import { resolveChunkNdjsonPath } from "#/etl/chunk-ndjson-path";
import {
  serializeNdjsonLines,
  writeNdjsonToFile,
} from "#/etl/serialize-ndjson-to-file";
import type { WpExtractItem } from "#/db/wp-extract-output";
import type { WpExtractKeysetCursor } from "#/db/wp-extract-post-order";
import {
  buildExtractItemsForPosts,
  fetchWpPostIdsByKeysetPage,
  fetchWpPostsByIds,
  type ExtractWpPostTypeBundleOptions,
  type WpExtractRow,
} from "#/db/wp-extract-posts";
import { extractLabelFromOptions } from "#/db/wp-extract-terms";
import { DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE } from "#/db/readonly-array-chunks";
import type { MigrationExtractOptions } from "#/etl/extract-options";
import {
  isPostExtractOptions,
  isTermExtractOptions,
} from "#/etl/extract-options";
import { streamExtractTermChunk } from "#/etl/stream-extract-term-chunk";
import type { ChunkExtractStartCursor } from "#/workflow/activity-contracts";
import type { ChunkPlan } from "#/workflow/chunk-plan";
import { EXTRACT_PREVIEW_ITEM_COUNT } from "#/workflow/extract-chunk-payload";

export type StreamExtractChunkHeartbeat = (details: {
  phase: "extract";
  subBatchIndex: number;
  itemCount: number;
}) => void;

export type StreamExtractChunkInput = {
  target: string;
  chunk: ChunkPlan;
  extractOptions: MigrationExtractOptions;
  startCursor: ChunkExtractStartCursor;
  subBatchSize?: number;
  heartbeat?: StreamExtractChunkHeartbeat;
  persistPipelineData: boolean;
  onExtractedItems?: (items: readonly WpExtractItem[]) => void | Promise<void>;
};

type PostStreamExtractChunkInput = Omit<
  StreamExtractChunkInput,
  "extractOptions"
> & {
  extractOptions: ExtractWpPostTypeBundleOptions;
};

export type StreamExtractChunkResult = {
  itemCount: number;
  rawExtractNdjsonPath: string;
  previewItems: readonly WpExtractItem[];
  postType: string;
};

function postTypeFromExtractOptions(
  extractOptions: MigrationExtractOptions,
  target: string,
): string {
  return extractLabelFromOptions(extractOptions, target);
}

async function handleExtractedItems(
  items: readonly WpExtractItem[],
  options: {
    rawExtractNdjsonPath: string | undefined;
    append: boolean;
    previewItems: WpExtractItem[];
    onExtractedItems?: (
      items: readonly WpExtractItem[],
    ) => void | Promise<void>;
  },
): Promise<void> {
  if (options.onExtractedItems !== undefined) {
    await options.onExtractedItems(items);
  }

  if (options.rawExtractNdjsonPath !== undefined) {
    await writeNdjsonToFile(
      options.rawExtractNdjsonPath,
      serializeNdjsonLines(items),
      options.append,
    );
  }

  for (const item of items) {
    if (options.previewItems.length >= EXTRACT_PREVIEW_ITEM_COUNT) {
      break;
    }
    options.previewItems.push(item);
  }
}

async function flushPostSubBatch(
  pool: Pool,
  extractOptions: ExtractWpPostTypeBundleOptions,
  postBuffer: WpExtractRow[],
  rawExtractNdjsonPath: string | undefined,
  append: boolean,
  previewItems: WpExtractItem[],
  onExtractedItems: StreamExtractChunkInput["onExtractedItems"],
  itemCountSoFar: number,
  subBatchIndex: number,
  heartbeat?: StreamExtractChunkHeartbeat,
): Promise<number> {
  const items = await buildExtractItemsForPosts(
    pool,
    extractOptions,
    postBuffer,
  );
  await handleExtractedItems(items, {
    rawExtractNdjsonPath,
    append,
    previewItems,
    onExtractedItems,
  });

  const nextCount = itemCountSoFar + items.length;
  heartbeat?.({
    phase: "extract",
    subBatchIndex,
    itemCount: nextCount,
  });
  return nextCount;
}

function postStartCursor(
  startCursor: ChunkExtractStartCursor,
): WpExtractKeysetCursor {
  if (startCursor.kind !== "post") {
    throw new Error(
      `Expected a post start cursor for post extraction (got: ${startCursor.kind})`,
    );
  }
  return {
    lastPostId: startCursor.lastPostId,
    lastOrderValue: startCursor.lastOrderValue,
  };
}

async function extractChunkByKeysetPages(
  pool: Pool,
  input: PostStreamExtractChunkInput,
  rawExtractNdjsonPath: string | undefined,
  previewItems: WpExtractItem[],
): Promise<{ itemCount: number; rawFileStarted: boolean }> {
  const subBatchSize = input.subBatchSize ?? DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE;
  const { extractOptions, chunk } = input;
  const chunkItemLimit = chunk.endCount - chunk.startCount + 1;
  let cursor = postStartCursor(input.startCursor);
  let itemCount = 0;
  let subBatchIndex = 0;
  let rawFileStarted = false;

  while (itemCount < chunkItemLimit) {
    const remaining = chunkItemLimit - itemCount;
    const requested = Math.min(subBatchSize, remaining);
    const page = await fetchWpPostIdsByKeysetPage(
      pool,
      extractOptions,
      cursor,
      requested,
    );
    if (page.ids.length === 0) {
      break;
    }

    const pageIds = page.ids.slice(0, remaining);
    const postsById = await fetchWpPostsByIds(pool, pageIds, {
      columns: extractOptions.columns,
      chunkSize: extractOptions.chunkSize,
    });
    const postBuffer: WpExtractRow[] = [];
    for (const id of pageIds) {
      const row = postsById.get(id);
      if (row !== undefined) {
        postBuffer.push(row);
      }
    }

    itemCount = await flushPostSubBatch(
      pool,
      extractOptions,
      postBuffer,
      rawExtractNdjsonPath,
      rawFileStarted,
      previewItems,
      input.onExtractedItems,
      itemCount,
      subBatchIndex,
      input.heartbeat,
    );
    rawFileStarted = rawExtractNdjsonPath !== undefined;
    subBatchIndex += 1;
    if (page.nextCursor !== null) {
      cursor = page.nextCursor;
    }

    if (itemCount >= chunkItemLimit) {
      break;
    }
    if (page.ids.length < requested) {
      break;
    }
  }

  return { itemCount, rawFileStarted };
}

export async function streamExtractChunk(
  pool: Pool,
  input: StreamExtractChunkInput,
): Promise<StreamExtractChunkResult> {
  if (isTermExtractOptions(input.extractOptions)) {
    return streamExtractTermChunk(pool, input, input.extractOptions);
  }

  const postExtractOptions = input.extractOptions;
  if (!isPostExtractOptions(postExtractOptions)) {
    throw new Error("Unsupported extract options");
  }

  const persistNdjson = input.persistPipelineData;

  const rawExtractNdjsonPath = persistNdjson
    ? resolveChunkNdjsonPath(
        input.target,
        input.chunk,
        "extracts",
        ".raw.ndjson",
      )
    : undefined;
  if (rawExtractNdjsonPath !== undefined) {
    await mkdir(path.dirname(rawExtractNdjsonPath), { recursive: true });
  }

  const previewItems: WpExtractItem[] = [];
  const postInput: PostStreamExtractChunkInput = {
    ...input,
    extractOptions: postExtractOptions,
  };
  const { itemCount, rawFileStarted } = await extractChunkByKeysetPages(
    pool,
    postInput,
    rawExtractNdjsonPath,
    previewItems,
  );

  if (rawExtractNdjsonPath !== undefined && !rawFileStarted) {
    await writeFile(rawExtractNdjsonPath, "", "utf8");
  }

  return {
    itemCount,
    rawExtractNdjsonPath: rawExtractNdjsonPath ?? "",
    previewItems,
    postType: postTypeFromExtractOptions(postExtractOptions, input.target),
  };
}
