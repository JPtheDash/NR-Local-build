import { appendFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { getSanityDocumentId } from "#/sanity/sanity-import";
import { sanitizeDocumentReplacementCharacters } from "#/text/sanitize-replacement-characters";

/** One NDJSON record per line (`JSON.stringify` + newline), per the NDJSON spec. */
export function serializeNdjsonLine(value: unknown): string {
  const { document, hadReplacementChar } =
    sanitizeDocumentReplacementCharacters(value);
  if (hadReplacementChar) {
    console.warn(
      `[migration] sanitized U+FFFD in document ${getSanityDocumentId(document) ?? "(unknown id)"} before NDJSON write`,
    );
  }
  return `${JSON.stringify(document)}\n`;
}

export function serializeNdjsonLines(values: readonly unknown[]): string {
  if (values.length === 0) {
    return "";
  }
  return values.map(serializeNdjsonLine).join("");
}

export async function writeNdjsonDocumentsToFile(
  filePath: string,
  documents: readonly unknown[],
): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, serializeNdjsonLines(documents), "utf8");
}

export async function writeNdjsonToFile(
  filePath: string,
  body: string,
  append: boolean,
): Promise<void> {
  if (body.length === 0) {
    return;
  }
  if (append) {
    await appendFile(filePath, body, "utf8");
  } else {
    await writeFile(filePath, body, "utf8");
  }
}
