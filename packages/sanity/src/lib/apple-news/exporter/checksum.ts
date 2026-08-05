import { isRecord } from "@nr/shared/is-record";

const CRC_TABLE = ((): Uint32Array => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xed_b8_83_20 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

export const crc32Hex = (input: string): string => {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xff_ff_ff_ff;
  for (const byte of bytes) {
    crc = ((CRC_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8)) >>> 0;
  }
  return ((crc ^ 0xff_ff_ff_ff) >>> 0).toString(16).padStart(8, "0");
};

const VOLATILE_METADATA_KEYS = new Set([
  "dateCreated",
  "dateModified",
  "datePublished",
  "generatorVersion",
]);

// Dates and generator version change on every export without changing content,
// so they are excluded to keep the checksum stable (mirrors the WP plugin).
const stripVolatileFields = (documentJson: string): string => {
  const parsed: unknown = JSON.parse(documentJson);
  if (!isRecord(parsed) || !isRecord(parsed.metadata)) {
    return documentJson;
  }
  const metadata = Object.fromEntries(
    Object.entries(parsed.metadata).filter(
      ([key]) => !VOLATILE_METADATA_KEYS.has(key),
    ),
  );
  return JSON.stringify({ ...parsed, metadata });
};

export const computeArticleChecksum = (
  documentJson: string,
  metadataJson: string,
  bundleUrls: string[],
): string =>
  crc32Hex(
    stripVolatileFields(documentJson) +
      metadataJson +
      [...bundleUrls].sort().join(","),
  );
