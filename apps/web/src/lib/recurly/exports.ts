import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { createGunzip } from "node:zlib";

import { getRecurlyClient } from "@/lib/recurly/client";

export async function getLatestExportDate(): Promise<string> {
  const { dates } = await getRecurlyClient().getExportDates();
  const latest = dates?.toSorted((a, b) => a.localeCompare(b)).at(-1);
  if (latest == null) {
    throw new Error("Recurly returned no automated export dates.");
  }
  return latest;
}

// Recurly does not document the compression of automated export files, so the
// format is decided by the downloaded file's extension at runtime.
function decompress(name: string, body: Readable): Readable {
  if (name.endsWith(".gz")) {
    return body.pipe(createGunzip());
  }
  if (name.endsWith(".csv")) {
    return body;
  }
  throw new Error(`Unrecognized export file extension: ${name}`);
}

export async function downloadExportFile(
  date: string,
  matchesName: (name: string) => boolean,
): Promise<Readable> {
  const { files } = await getRecurlyClient().getExportFiles(date);
  const matches = (files ?? []).filter(
    (file) => file.name != null && matchesName(file.name),
  );
  const names = (files ?? []).map((file) => file.name).join(", ");
  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly one matching export file for ${date}, found ${matches.length}. Available: ${names}`,
    );
  }
  const file = matches[0];
  if (file?.name == null || file.href == null) {
    throw new Error(`Export file for ${date} has no download href.`);
  }

  const response = await fetch(file.href);
  if (!response.ok || response.body == null) {
    throw new Error(
      `Export file download failed for ${file.name}: ${response.status}`,
    );
  }
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- DOM and node:stream/web ReadableStream types diverge; the runtime object is the same
  const body = response.body as unknown as WebReadableStream<Uint8Array>;
  return decompress(file.name, Readable.fromWeb(body));
}
