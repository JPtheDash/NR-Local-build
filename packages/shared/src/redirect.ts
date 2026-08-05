// A safe internal path: a leading "/", but not "//" or "/\" — browsers can
// treat either as an absolute URL pointing at another origin.
const RELATIVE_URL_PATTERN = /^\/(?![/\\])/;

/**
 * True only for same-origin relative paths, so callers can reject an absolute
 * or protocol-relative value outright instead of silently falling back.
 */
export function isRelativeUrl(raw: string | null | undefined): raw is string {
  return raw != null && RELATIVE_URL_PATTERN.test(raw);
}

/**
 * Only same-origin relative paths are honored, so the parameter cannot be abused as an open redirect to another site.
 */
export function safeRedirectTarget(raw: string | null | undefined): string {
  return isRelativeUrl(raw) ? raw : "/";
}
