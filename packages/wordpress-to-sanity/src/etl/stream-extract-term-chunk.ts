import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { Pool } from "mysql2/promise";

import { resolveChunkNdjsonPath } from "#/etl/chunk-ndjson-path";
import {
  serializeNdjsonLines,
  writeNdjsonToFile,
} from "#/etl/serialize-ndjson-to-file";
import type { WpExtractItem } from "#/db/wp-extract-output";
import {
  buildExtractItemsForTerms,
  extractLabelFromOptions,
  fetchWpTermIdsByKeysetPage,
  type ExtractWpTermTaxonomyOptions,
  type WpTermExtractKeysetCursor,
} from "#/db/wp-extract-terms";
import { DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE } from "#/db/readonly-array-chunks";
import type { ChunkExtractStartCursor } from "#/workflow/activity-contracts";
import { EXTRACT_PREVIEW_ITEM_COUNT } from "#/workflow/extract-chunk-payload";
import type {
  StreamExtractChunkHeartbeat,
  StreamExtractChunkInput,
  StreamExtractChunkResult,
} from "#/etl/stream-extract-chunk";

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

async function flushTermSubBatch(
  pool: Pool,
  extractOptions: ExtractWpTermTaxonomyOptions,
  termIds: readonly number[],
  rawExtractNdjsonPath: string | undefined,
  append: boolean,
  previewItems: WpExtractItem[],
  onExtractedItems: StreamExtractChunkInput["onExtractedItems"],
  itemCountSoFar: number,
  subBatchIndex: number,
  heartbeat?: StreamExtractChunkHeartbeat,
): Promise<number> {
  const items = await buildExtractItemsForTerms(pool, extractOptions, termIds);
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

function termStartCursor(
  startCursor: ChunkExtractStartCursor,
): WpTermExtractKeysetCursor {
  if (startCursor.kind !== "term") {
    throw new Error(
      `Expected a term start cursor for term extraction (got: ${startCursor.kind})`,
    );
  }
  return { lastTermId: startCursor.lastTermId };
}

async function extractTermChunkByKeysetPages(
  pool: Pool,
  input: StreamExtractChunkInput,
  extractOptions: ExtractWpTermTaxonomyOptions,
  rawExtractNdjsonPath: string | undefined,
  previewItems: WpExtractItem[],
): Promise<{ itemCount: number; rawFileStarted: boolean }> {
  const subBatchSize = input.subBatchSize ?? DEFAULT_MYSQL_IN_CLAUSE_BATCH_SIZE;
  const { chunk } = input;
  const chunkItemLimit = chunk.endCount - chunk.startCount + 1;
  let cursor = termStartCursor(input.startCursor);
  let itemCount = 0;
  let subBatchIndex = 0;
  let rawFileStarted = false;

  while (itemCount < chunkItemLimit) {
    const remaining = chunkItemLimit - itemCount;
    const requested = Math.min(subBatchSize, remaining);
    const page = await fetchWpTermIdsByKeysetPage(
      pool,
      extractOptions,
      cursor,
      requested,
    );
    if (page.ids.length === 0) {
      break;
    }

    const pageIds = page.ids.slice(0, remaining);
    itemCount = await flushTermSubBatch(
      pool,
      extractOptions,
      pageIds,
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

export async function streamExtractTermChunk(
  pool: Pool,
  input: StreamExtractChunkInput,
  extractOptions: ExtractWpTermTaxonomyOptions,
): Promise<StreamExtractChunkResult> {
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
  const { itemCount, rawFileStarted } = await extractTermChunkByKeysetPages(
    pool,
    input,
    extractOptions,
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
    postType: extractLabelFromOptions(extractOptions, input.target),
  };
}
