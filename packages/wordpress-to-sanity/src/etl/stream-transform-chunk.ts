import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { resolveChunkNdjsonPath } from "#/etl/chunk-ndjson-path";
import { readNdjsonLines } from "#/etl/read-ndjson-lines";
import {
  serializeNdjsonLine,
  writeNdjsonToFile,
} from "#/etl/serialize-ndjson-to-file";
import type { WpExtractItem } from "#/db/wp-extract-output";
import { getSanityDocumentId } from "#/sanity/sanity-import";
import type { SanityDocumentLike } from "@sanity/types";
import type { ChunkPlan } from "#/workflow/chunk-plan";
import { TRANSFORM_PREVIEW_ITEM_COUNT } from "#/workflow/transform-chunk-payload";

export type StreamTransformChunkHeartbeat = (details: {
  lineIndex: number;
  itemCount: number;
}) => void;

export type StreamTransformChunkInput = {
  target: string;
  chunk: ChunkPlan;
  rawExtractNdjsonPath: string;
  postType: string;
  transform: (item: WpExtractItem) => SanityDocumentLike | null | undefined;
  heartbeat?: StreamTransformChunkHeartbeat;
};

export type StreamTransformChunkResult = {
  itemCount: number;
  transformNdjsonPath: string;
  previewItems: SanityDocumentLike[];
  postType: string;
};

function parseExtractLine(line: string): WpExtractItem | null {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    return null;
  }
  return JSON.parse(trimmed) as WpExtractItem;
}

export async function streamTransformChunk(
  input: StreamTransformChunkInput,
): Promise<StreamTransformChunkResult> {
  const { postType } = input;
  const transformNdjsonPath = resolveChunkNdjsonPath(
    input.target,
    input.chunk,
    "transforms",
    ".final.ndjson",
  );

  await mkdir(path.dirname(transformNdjsonPath), { recursive: true });
  await writeFile(transformNdjsonPath, "", "utf8");

  const previewItems: SanityDocumentLike[] = [];
  const seenDocumentIds = new Set<string>();
  let itemCount = 0;
  let lineIndex = 0;
  let fileStarted = false;

  if (input.rawExtractNdjsonPath.length === 0) {
    return { itemCount: 0, transformNdjsonPath, previewItems, postType };
  }

  for await (const line of readNdjsonLines(input.rawExtractNdjsonPath)) {
    const item = parseExtractLine(line);
    if (item === null) {
      continue;
    }
    const transformed = input.transform(item);
    if (transformed === null || transformed === undefined) {
      lineIndex += 1;
      continue;
    }
    const documentId = getSanityDocumentId(transformed);
    if (documentId !== undefined) {
      if (seenDocumentIds.has(documentId)) {
        continue;
      }
      seenDocumentIds.add(documentId);
    }
    await writeNdjsonToFile(
      transformNdjsonPath,
      serializeNdjsonLine(transformed),
      fileStarted,
    );
    fileStarted = true;
    if (previewItems.length < TRANSFORM_PREVIEW_ITEM_COUNT) {
      previewItems.push(transformed);
    }
    itemCount += 1;
    lineIndex += 1;
    input.heartbeat?.({ lineIndex, itemCount });
  }

  if (!fileStarted) {
    await writeFile(transformNdjsonPath, "", "utf8");
  }

  return { itemCount, transformNdjsonPath, previewItems, postType };
}
