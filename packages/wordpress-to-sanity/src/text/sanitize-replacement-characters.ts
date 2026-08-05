const REPLACEMENT_CHAR = "�";
const REPLACEMENT_RUN = /�+/g;
const LATIN_LETTER = /[A-Za-z]/;
const TRAILING_NON_LETTER = /[\s.,!?"')]+$/;
const LEADING_NON_LETTER = /^[\s.,!?"'(]+/;

/**
 * Some WordPress rows already have U+FFFD baked into `post_title`/`post_content`/
 * postmeta at rest (confirmed against the source DB — this isn't a charset
 * mismatch in our own MySQL connection, the original byte is permanently gone).
 * Left as-is, `@sanity/import` aborts the entire chunk on the first occurrence,
 * and even if allowed through, a bare replacement glyph would render on the
 * live site.
 *
 * The original character can't be recovered, so this applies a best-effort
 * rule from the surrounding context: a run of U+FFFD attached directly to a
 * preceding letter (no space) is almost always a lost apostrophe — contractions
 * and possessives never have a space before the apostrophe (e.g. "city's",
 * "soldiers'"). A run that instead sits between words with a space is treated
 * as a lost dash/quote and normalized to an em dash. Anything else (digits,
 * URL slugs, punctuation-only context) is dropped.
 */
function replaceRun(before: string, after: string): string {
  if (LATIN_LETTER.test(before.at(-1) ?? "")) {
    return "'";
  }

  const nearestBefore = before.replace(TRAILING_NON_LETTER, "").at(-1) ?? "";
  const nearestAfter = after.replace(LEADING_NON_LETTER, "").at(0) ?? "";
  const isProseContext =
    LATIN_LETTER.test(nearestBefore) || LATIN_LETTER.test(nearestAfter);

  return isProseContext ? "—" : "";
}

export function sanitizeReplacementCharacters(value: string): string {
  if (!value.includes(REPLACEMENT_CHAR)) {
    return value;
  }
  return value.replace(REPLACEMENT_RUN, (run: string, offset: number) =>
    replaceRun(value.slice(0, offset), value.slice(offset + run.length)),
  );
}

function sanitizeValue(value: unknown): unknown {
  if (typeof value === "string") {
    return sanitizeReplacementCharacters(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entryValue]) => [
        key,
        sanitizeValue(entryValue),
      ]),
    );
  }
  return value;
}

/** Recursively sanitizes every string in a document, returning a new value plus whether a fix was made (so the caller can log the document id for editorial review). */
export function sanitizeDocumentReplacementCharacters(document: unknown): {
  document: unknown;
  hadReplacementChar: boolean;
} {
  const hadReplacementChar =
    JSON.stringify(document)?.includes(REPLACEMENT_CHAR) ?? false;
  if (!hadReplacementChar) {
    return { document, hadReplacementChar: false };
  }
  return { document: sanitizeValue(document), hadReplacementChar: true };
}
