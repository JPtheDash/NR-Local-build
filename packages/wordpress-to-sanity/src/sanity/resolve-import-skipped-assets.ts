import { readNdjsonLines } from "#/etl/read-ndjson-lines";
import type { ImportSkippedAsset } from "#/workflow/activity-contracts";
import {
  getImageUrlFromImportAsset,
  parseFailedImageUploadUrl,
} from "#/sanity/import-image-upload-warnings";

type TransformNdjsonDocument = {
  slug?: {
    current?: unknown;
  };
};

function slugFromTransformDocument(document: TransformNdjsonDocument): string {
  const current = document.slug?.current;
  if (typeof current === "string" && current.length > 0) {
    return current;
  }
  return "unknown";
}

function collectSanityImportImageUrls(
  value: unknown,
  imageUrls: string[],
): void {
  if (value === null || value === undefined) {
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectSanityImportImageUrls(item, imageUrls);
    }
    return;
  }

  if (typeof value !== "object") {
    return;
  }

  const record = value as Record<string, unknown>;
  const assetReference = record._sanityAsset;
  if (typeof assetReference === "string") {
    const imageUrl = getImageUrlFromImportAsset(assetReference);
    if (imageUrl !== undefined) {
      imageUrls.push(imageUrl);
    }
  }

  for (const key of Object.keys(record)) {
    if (key === "_sanityAsset") {
      continue;
    }
    collectSanityImportImageUrls(record[key], imageUrls);
  }
}

async function buildImageUrlToSlugMap(
  ndjsonPath: string,
): Promise<Map<string, string>> {
  const imageUrlToSlug = new Map<string, string>();

  if (ndjsonPath.length === 0) {
    return imageUrlToSlug;
  }

  for await (const line of readNdjsonLines(ndjsonPath)) {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      continue;
    }

    const document = JSON.parse(trimmed) as TransformNdjsonDocument;
    const slug = slugFromTransformDocument(document);
    const imageUrls: string[] = [];
    collectSanityImportImageUrls(document, imageUrls);

    for (const imageUrl of imageUrls) {
      imageUrlToSlug.set(imageUrl, slug);
    }
  }

  return imageUrlToSlug;
}

export type ResolveImportSkippedAssetsResult = {
  skippedAssets: ImportSkippedAsset[];
  imageAssetCount: number;
};

export async function resolveImportSkippedAssets(
  warnings: readonly { message: string }[],
  ndjsonPath: string,
): Promise<ResolveImportSkippedAssetsResult> {
  const imageUrlToSlug = await buildImageUrlToSlugMap(ndjsonPath);
  const skippedAssets: ImportSkippedAsset[] = [];
  const seen = new Set<string>();

  for (const warning of warnings) {
    const imageUrl = parseFailedImageUploadUrl(warning.message);
    if (imageUrl === undefined) {
      continue;
    }

    const slug = imageUrlToSlug.get(imageUrl) ?? "unknown";
    const dedupeKey = `${slug}:${imageUrl}`;
    if (seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);

    skippedAssets.push({
      slug,
      imageUrl,
      message: warning.message,
    });
  }

  return {
    skippedAssets,
    imageAssetCount: imageUrlToSlug.size,
  };
}
