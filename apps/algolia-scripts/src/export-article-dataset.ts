import { mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import type { createSyncClient } from "@nr/sanity/sync-client";
import { exportDataset } from "@sanity/export";
import * as tar from "tar";

export type ExportedDataset = Readonly<{
  ndjsonPath: string;
  cleanup: () => Promise<void>;
}>;

export async function exportArticleDataset({
  client,
  dataset,
}: {
  client: ReturnType<typeof createSyncClient>;
  dataset: string;
}): Promise<ExportedDataset> {
  const workDir = await mkdtemp(path.join(tmpdir(), "algolia-sanity-export-"));
  const archivePath = path.join(workDir, "export.tar.gz");
  const extractDir = path.join(workDir, "extracted");
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- extractDir is a temp dir we just created above, never user input
  await mkdir(extractDir, { recursive: true });

  await exportDataset({
    client,
    dataset,
    outputPath: archivePath,
    assets: false,
    raw: true,
    drafts: false,
    types: ["article", "person", "accessLevel", "section", "podcastSeries"],
  });

  await tar.x({ file: archivePath, cwd: extractDir });

  // @sanity/export wraps the archive contents in a single
  // "<projectId>-export-<timestamp>" directory rather than writing
  // data.ndjson at the archive root.
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- extractDir is a temp dir we just created above, never user input
  const [entry] = await readdir(extractDir, { withFileTypes: true });
  if (!entry?.isDirectory()) {
    throw new Error(
      `Unexpected Sanity export archive layout in ${archivePath}`,
    );
  }

  return {
    ndjsonPath: path.join(extractDir, entry.name, "data.ndjson"),
    cleanup: () => rm(workDir, { recursive: true, force: true }),
  };
}
