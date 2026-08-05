/** `@sanity/import` v6: `Failed to upload asset: https://…` */
const FAILED_ASSET_UPLOAD_PATTERN =
  /Failed to upload asset:\s*(https?:\/\/\S+)/;

export function getImageUrlFromImportAsset(
  assetReference: string,
): string | undefined {
  const prefix = "image@";
  if (!assetReference.startsWith(prefix)) {
    return undefined;
  }
  const url = assetReference.slice(prefix.length);
  return url.length > 0 ? url : undefined;
}

export function parseFailedImageUploadUrl(message: string): string | undefined {
  const match = FAILED_ASSET_UPLOAD_PATTERN.exec(message);
  return match?.[1];
}
