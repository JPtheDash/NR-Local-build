import type { SanityClient } from "@sanity/client";

import { getWpUploadsBaseUrl } from "#/client/client-context";
import { createSanityMigrationClient } from "#/sanity/sanity-migration-client";
import {
  cleanupPlanForDocumentType,
  type CleanupPlan,
} from "#/sanity/schema-cleanup-plan";

export type CleanupTargetResult = {
  documentCount: number;
  assetCount: number;
  failedDeletes: CleanupDeleteFailure[];
};

/** A document that could not be deleted during cleanup, with the surfaced reason. */
export type CleanupDeleteFailure = { id: string; reason: string };

function deleteFailureReason(err: unknown): string {
  let current: unknown = err;
  let deepest: string | undefined;
  for (
    let depth = 0;
    depth < 20 && current !== null && typeof current === "object";
    depth += 1
  ) {
    const message = (current as { message?: unknown }).message;
    if (typeof message === "string" && message.trim().length > 0) {
      deepest = message;
    }
    current = (current as { cause?: unknown }).cause;
  }
  const text =
    deepest ?? (typeof err === "string" ? err : undefined) ?? "Unknown error";
  return text.split("\n")[0]?.trim() ?? text.trim();
}

export const SANITY_DELETE_BATCH_SIZE = 500;

function isAssetId(value: string): boolean {
  return value.startsWith("image-") || value.startsWith("file-");
}

function readImageAssetId(value: unknown): string | undefined {
  if (value === null || value === undefined || typeof value !== "object") {
    return undefined;
  }
  const record = value as Record<string, unknown>;
  const asset = record.asset;
  if (asset !== null && asset !== undefined && typeof asset === "object") {
    const assetRecord = asset as Record<string, unknown>;
    if (typeof assetRecord._ref === "string" && isAssetId(assetRecord._ref)) {
      return assetRecord._ref;
    }
    if (typeof assetRecord._id === "string" && isAssetId(assetRecord._id)) {
      return assetRecord._id;
    }
  }
  if (typeof record._ref === "string" && isAssetId(record._ref)) {
    return record._ref;
  }
  return undefined;
}

function collectAssetIdsAtPath(
  current: unknown,
  segments: readonly string[],
  ids: Set<string>,
): void {
  if (segments.length === 0 || current === null || current === undefined) {
    return;
  }
  if (Array.isArray(current)) {
    for (const item of current) {
      collectAssetIdsAtPath(item, segments, ids);
    }
    return;
  }
  if (typeof current !== "object") {
    return;
  }
  const record = current as Record<string, unknown>;
  const [head, ...tail] = segments;
  if (head === undefined) {
    return;
  }
  if (tail.length === 0) {
    const assetId = readImageAssetId(record[head]);
    if (assetId !== undefined) {
      ids.add(assetId);
    }
    return;
  }
  collectAssetIdsAtPath(record[head], tail, ids);
}

function collectAssetIdsFromDocument(
  document: Record<string, unknown>,
  imageFieldPaths: readonly string[] | undefined,
): Set<string> {
  const ids = new Set<string>();
  for (const path of imageFieldPaths ?? []) {
    collectAssetIdsAtPath(document, path.split("."), ids);
  }
  return ids;
}

// GROQ can't project a dot-path key (`heroImage.image`); project each path's
// top-level field (the whole object) and let `collectAssetIdsAtPath` walk into it.
function buildDocumentProjection(
  imageFieldPaths: readonly string[] | undefined,
): string {
  const topLevelFields = [
    ...new Set(
      (imageFieldPaths ?? [])
        .map((path) => path.split(".")[0])
        .filter(
          (field): field is string => field !== undefined && field !== "",
        ),
    ),
  ];
  if (topLevelFields.length === 0) {
    return "_id";
  }
  return `_id, ${topLevelFields.join(", ")}`;
}

function buildWpUploadsUrlPattern(
  baseUrl: string | undefined,
): string | undefined {
  if (baseUrl === undefined || baseUrl.trim().length === 0) {
    return undefined;
  }
  const trimmed = baseUrl.trim().replace(/\/$/, "");
  return `${trimmed}/*`;
}

export async function countCleanupDocuments(
  client: SanityClient,
  plan: CleanupPlan,
  limit: number | undefined,
): Promise<number> {
  const slice = limit !== undefined ? `[0...${String(limit)}]` : "";
  const query = `count(*[_type == $documentType]${slice})`;
  return client.fetch<number>(query, { documentType: plan.documentType });
}

export async function fetchCleanupDocumentChunk(
  client: SanityClient,
  plan: CleanupPlan,
  offset: number,
  batchSize: number,
  globalLimit: number | undefined,
): Promise<Record<string, unknown>[]> {
  const effectiveEnd =
    globalLimit !== undefined
      ? Math.min(offset + batchSize, globalLimit)
      : offset + batchSize;
  if (offset >= effectiveEnd) {
    return [];
  }
  const projection = buildDocumentProjection(plan.imageFieldPaths);
  const query = `*[_type == $documentType] | order(_id asc) [${String(offset)}...${String(effectiveEnd)}]{ ${projection} }`;
  return client.fetch<Record<string, unknown>[]>(query, {
    documentType: plan.documentType,
  });
}

async function fetchReferencedAssetIds(
  client: SanityClient,
  documentType: string,
): Promise<string[]> {
  const query = `*[_type == "sanity.imageAsset" && count(*[_type == $documentType && references(^._id)]) > 0]._id`;
  return client.fetch<string[]>(query, { documentType });
}

async function fetchWpUploadImageAssetIds(
  client: SanityClient,
  urlPattern: string | undefined,
): Promise<string[]> {
  if (urlPattern === undefined) {
    return [];
  }
  const query = `*[_type == "sanity.imageAsset" && (
    (defined(url) && url match $urlPattern) ||
    (defined(source.url) && source.url match $urlPattern) ||
    (defined(originalFilename) && originalFilename match "wp-content/uploads/*")
  )]._id`;
  return client.fetch<string[]>(query, { urlPattern });
}

export async function collectCleanupAssetIds(opts: {
  client: SanityClient;
  plan: CleanupPlan;
  documents?: readonly Record<string, unknown>[];
  includeWpUploadAssets?: boolean;
}): Promise<Set<string>> {
  const assetIds = new Set<string>();

  if (opts.documents !== undefined) {
    for (const document of opts.documents) {
      for (const id of collectAssetIdsFromDocument(
        document,
        opts.plan.imageFieldPaths,
      )) {
        assetIds.add(id);
      }
    }
  }

  for (const id of await fetchReferencedAssetIds(
    opts.client,
    opts.plan.documentType,
  )) {
    if (typeof id === "string" && isAssetId(id)) {
      assetIds.add(id);
    }
  }

  if (opts.includeWpUploadAssets !== false) {
    const pattern = buildWpUploadsUrlPattern(getWpUploadsBaseUrl());
    for (const id of await fetchWpUploadImageAssetIds(opts.client, pattern)) {
      if (typeof id === "string" && isAssetId(id)) {
        assetIds.add(id);
      }
    }
  }

  return assetIds;
}

const CLEANUP_SYSTEM_FIELDS = new Set([
  "_id",
  "_type",
  "_rev",
  "_createdAt",
  "_updatedAt",
]);

/** Collect Sanity unset-paths for every reference under `value` that points at a deleted id. */
function collectReferencePaths(
  value: unknown,
  deletedIds: ReadonlySet<string>,
  basePath: string,
  out: string[],
): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const key =
        item !== null &&
        typeof item === "object" &&
        typeof (item as { _key?: unknown })._key === "string"
          ? `[_key=="${(item as { _key: string })._key}"]`
          : `[${index}]`;
      collectReferencePaths(item, deletedIds, `${basePath}${key}`, out);
    });
    return;
  }
  if (value === null || typeof value !== "object") {
    return;
  }
  const record = value as Record<string, unknown>;
  if (typeof record._ref === "string") {
    if (deletedIds.has(record._ref)) {
      out.push(basePath);
    }
    return;
  }
  for (const [key, child] of Object.entries(record)) {
    if (key.startsWith("_")) {
      continue;
    }
    collectReferencePaths(child, deletedIds, `${basePath}.${key}`, out);
  }
}

function referenceUnsetPathsForDocument(
  doc: Record<string, unknown>,
  deletedIds: ReadonlySet<string>,
): string[] {
  const paths: string[] = [];
  for (const [key, value] of Object.entries(doc)) {
    if (CLEANUP_SYSTEM_FIELDS.has(key)) {
      continue;
    }
    collectReferencePaths(value, deletedIds, key, paths);
  }
  return paths;
}

/**
 * Force-delete: strip incoming references so documents can be removed even when
 * other documents (e.g. articles referencing an author) still point at them.
 * Sanity has no force-delete flag for strong references, so the referring docs
 * are patched to unset the reference before the target is deleted.
 */
async function clearIncomingReferences(
  client: SanityClient,
  ids: readonly string[],
): Promise<void> {
  const deletedIds = new Set(ids);
  const referrers = await client.fetch<Record<string, unknown>[]>(
    "*[references($ids)]",
    { ids: [...ids] },
  );
  const transaction = client.transaction();
  let patchCount = 0;
  for (const doc of referrers) {
    const id = doc._id;
    if (typeof id !== "string" || deletedIds.has(id)) {
      continue;
    }
    const paths = referenceUnsetPathsForDocument(doc, deletedIds);
    if (paths.length === 0) {
      continue;
    }
    transaction.patch(id, (patch) => patch.unset(paths));
    patchCount += 1;
  }
  if (patchCount > 0) {
    await transaction.commit({ visibility: "async" });
  }
}

async function commitBatchDelete(
  client: SanityClient,
  batch: readonly string[],
): Promise<void> {
  await clearIncomingReferences(client, batch);
  const transaction = client.transaction();
  for (const id of batch) {
    transaction.delete(id);
  }
  await transaction.commit();
}

/**
 * Fallback when an atomic batch delete fails: delete each document on its own
 * so one undeletable document (e.g. still referenced by a doc the strip missed)
 * doesn't strand the rest of the batch. Returns the documents that still failed.
 */
async function deleteIdsIndividually(
  client: SanityClient,
  batch: readonly string[],
): Promise<CleanupDeleteFailure[]> {
  const failures: CleanupDeleteFailure[] = [];
  for (const id of batch) {
    try {
      await clearIncomingReferences(client, [id]);
      await client.delete(id);
    } catch (err) {
      failures.push({ id, reason: deleteFailureReason(err) });
    }
  }
  return failures;
}

/**
 * Delete ids in batches. A batch is one atomic transaction for speed; if it
 * fails, the batch is retried one document at a time so deletable documents
 * still go through and only the truly stuck ones are reported as failures.
 */
export async function deleteSanityIdsBatched(
  client: SanityClient,
  ids: readonly string[],
  dryRun: boolean,
  batchSize: number = SANITY_DELETE_BATCH_SIZE,
  onProgress?: (deleted: number, total: number) => void,
): Promise<CleanupDeleteFailure[]> {
  if (ids.length === 0) {
    return [];
  }
  if (dryRun) {
    onProgress?.(ids.length, ids.length);
    return [];
  }
  const failures: CleanupDeleteFailure[] = [];
  for (let offset = 0; offset < ids.length; offset += batchSize) {
    const batch = ids.slice(offset, offset + batchSize);
    try {
      await commitBatchDelete(client, batch);
    } catch {
      failures.push(...(await deleteIdsIndividually(client, batch)));
    }
    onProgress?.(Math.min(offset + batch.length, ids.length), ids.length);
  }
  return failures;
}

export async function cleanupTarget(opts: {
  documentType: string;
  dryRun: boolean;
  limit?: number;
  client?: SanityClient;
}): Promise<CleanupTargetResult> {
  const plan = cleanupPlanForDocumentType(opts.documentType);
  const client = opts.client ?? createSanityMigrationClient();
  const totalCount = await countCleanupDocuments(client, plan, opts.limit);
  const batchSize = SANITY_DELETE_BATCH_SIZE;
  const chunkCount = Math.ceil(totalCount / batchSize) || 0;

  const documentIds: string[] = [];
  const assetIds = await collectCleanupAssetIds({
    client,
    plan,
    includeWpUploadAssets: true,
  });

  for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex += 1) {
    const offset = chunkIndex * batchSize;
    const documents = await fetchCleanupDocumentChunk(
      client,
      plan,
      offset,
      batchSize,
      opts.limit,
    );
    for (const document of documents) {
      const id = document._id;
      if (typeof id === "string" && id.length > 0) {
        documentIds.push(id);
      }
      for (const assetId of collectAssetIdsFromDocument(
        document,
        plan.imageFieldPaths,
      )) {
        assetIds.add(assetId);
      }
    }
  }

  const failedDeletes = await deleteSanityIdsBatched(
    client,
    documentIds,
    opts.dryRun,
  );
  await deleteSanityIdsBatched(client, [...assetIds], opts.dryRun);

  return {
    documentCount: documentIds.length - failedDeletes.length,
    assetCount: assetIds.size,
    failedDeletes,
  };
}
