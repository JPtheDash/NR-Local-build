import { getWpUploadsBaseUrl } from "#/client/client-context";

export function resolveWpUploadsUrl(relativePath: string): string {
  const baseUrl = getWpUploadsBaseUrl();
  if (baseUrl === undefined || baseUrl.length === 0) {
    throw new Error(
      "wpUploadsBaseUrl is not configured on the WordPress to Sanity migration client",
    );
  }
  const trimmed = relativePath.trim().replace(/^\/+/, "");
  if (trimmed.length === 0) {
    return "";
  }
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${trimmed}`;
}
