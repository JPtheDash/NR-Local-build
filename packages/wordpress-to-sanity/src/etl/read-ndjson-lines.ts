import { createReadStream } from "node:fs";

const NDJSON_LINE_SEPARATOR = "\n";

// `node:readline` splits on any Unicode line terminator (including U+2028/U+2029),
// but NDJSON records are only ever separated by a literal "\n" (see
// serializeNdjsonLine) — legacy WordPress content sometimes embeds a raw U+2028
// inside a string value, which readline would misread as a record boundary and
// corrupt the split. Splitting on the exact "\n" character avoids that.
export async function* readNdjsonLines(
  filePath: string,
): AsyncGenerator<string> {
  const stream = createReadStream(filePath, { encoding: "utf8" });
  let buffered = "";
  for await (const chunk of stream) {
    buffered += chunk as string;
    let newlineIndex = buffered.indexOf(NDJSON_LINE_SEPARATOR);
    while (newlineIndex !== -1) {
      yield buffered.slice(0, newlineIndex);
      buffered = buffered.slice(newlineIndex + 1);
      newlineIndex = buffered.indexOf(NDJSON_LINE_SEPARATOR);
    }
  }
  if (buffered.length > 0) {
    yield buffered;
  }
}
