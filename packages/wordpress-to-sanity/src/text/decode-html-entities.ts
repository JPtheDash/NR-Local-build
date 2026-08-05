import { decodeHTML } from "entities";

/** Decode HTML entities in WordPress text fields (e.g. "Arts &amp; Letters" → "Arts & Letters"). */
export function decodeHtmlEntities(value: string): string {
  return decodeHTML(value);
}
