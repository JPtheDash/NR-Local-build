const SANITY_CDN_HOST = "cdn.sanity.io";

export function isSanityCdnUrl(src: string): boolean {
  try {
    return new URL(src).hostname === SANITY_CDN_HOST;
  } catch {
    return false;
  }
}
