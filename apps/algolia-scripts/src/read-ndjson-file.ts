import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

export async function* readNdjsonFile<T>(filePath: string): AsyncGenerator<T> {
  const lineReader = createInterface({
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- filePath is an internal temp-dir path we generate, never user input
    input: createReadStream(filePath, { encoding: "utf8" }),
    crlfDelay: Infinity,
  });

  for await (const line of lineReader) {
    const trimmed = line.trim();
    if (trimmed.length > 0) {
      yield JSON.parse(trimmed);
    }
  }
}
