import {
  isSanityDocument,
  type SanityDocumentLike,
  type TypedObject,
} from "@sanity/types";

import { resolveWpUploadsUrl } from "#/media/wp-uploads-url";

/** NDJSON import reference: asset sourced by URL at import time. */
export type SanityImportImage = TypedObject & {
  _type: "image";
  _sanityAsset: `image@${string}`;
};

export type SanitySlug = {
  _type: "slug";
  current: string;
};

export function getSanityDocumentId(value: unknown): string | undefined {
  return isSanityDocument(value) ? value._id : undefined;
}

function absoluteAssetUrl(urlOrWpUploadsPath: string): string {
  const trimmed = urlOrWpUploadsPath.trim();
  if (trimmed.length === 0) {
    return "";
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return resolveWpUploadsUrl(trimmed);
}

export function createSanityImportImage(
  urlOrWpUploadsPath: string,
): SanityImportImage | undefined {
  const url = absoluteAssetUrl(urlOrWpUploadsPath);
  if (url.length === 0) {
    return undefined;
  }
  return {
    _type: "image",
    _sanityAsset: `image@${url}`,
  };
}

/** NDJSON import reference: file asset sourced by URL at import time. */
export type SanityImportFile = TypedObject & {
  _type: "file";
  _sanityAsset: `file@${string}`;
};

export function createSanityImportFile(
  urlOrWpUploadsPath: string,
): SanityImportFile | undefined {
  const url = absoluteAssetUrl(urlOrWpUploadsPath);
  if (url.length === 0) {
    return undefined;
  }
  return {
    _type: "file",
    _sanityAsset: `file@${url}`,
  };
}

export function createSanitySlug(current: string): SanitySlug {
  return { _type: "slug", current };
}

export type { SanityDocumentLike };
