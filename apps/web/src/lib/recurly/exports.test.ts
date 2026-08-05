import { text } from "node:stream/consumers";
import { gzipSync } from "node:zlib";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { downloadExportFile, getLatestExportDate } from "@/lib/recurly/exports";

const mocks = vi.hoisted(() => ({
  getExportDates: vi.fn(),
  getExportFiles: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock("@/lib/recurly/client", () => ({
  getRecurlyClient: () => ({
    getExportDates: mocks.getExportDates,
    getExportFiles: mocks.getExportFiles,
  }),
}));

const csvContent = "uuid,state\nabc123,active\n";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", mocks.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getLatestExportDate", () => {
  it("returns the most recent date", async () => {
    mocks.getExportDates.mockResolvedValue({
      dates: ["2026-07-11", "2026-07-13", "2026-07-12"],
    });

    await expect(getLatestExportDate()).resolves.toBe("2026-07-13");
  });

  it("throws when no dates are available", async () => {
    mocks.getExportDates.mockResolvedValue({ dates: [] });

    await expect(getLatestExportDate()).rejects.toThrow(
      "no automated export dates",
    );
  });
});

describe("downloadExportFile", () => {
  it("decompresses a gzip export file", async () => {
    mocks.getExportFiles.mockResolvedValue({
      files: [
        { name: "subscriptions_v7_2026-07-13.csv.gz", href: "https://s3/a" },
      ],
    });
    mocks.fetch.mockResolvedValue(new Response(gzipSync(csvContent)));

    const stream = await downloadExportFile("2026-07-13", (name) =>
      name.includes("subscriptions"),
    );

    await expect(text(stream)).resolves.toBe(csvContent);
    expect(mocks.fetch).toHaveBeenCalledWith("https://s3/a");
  });

  it("passes a plain csv file through unchanged", async () => {
    mocks.getExportFiles.mockResolvedValue({
      files: [
        { name: "subscriptions_v7_2026-07-13.csv", href: "https://s3/a" },
      ],
    });
    mocks.fetch.mockResolvedValue(new Response(csvContent));

    const stream = await downloadExportFile("2026-07-13", (name) =>
      name.includes("subscriptions"),
    );

    await expect(text(stream)).resolves.toBe(csvContent);
  });

  it("rejects an unrecognized file extension without downloading", async () => {
    mocks.getExportFiles.mockResolvedValue({
      files: [
        { name: "subscriptions_v7_2026-07-13.zip", href: "https://s3/a" },
      ],
    });
    mocks.fetch.mockResolvedValue(new Response(csvContent));

    await expect(
      downloadExportFile("2026-07-13", (name) =>
        name.includes("subscriptions"),
      ),
    ).rejects.toThrow("Unrecognized export file extension");
  });

  it("throws when no file matches, listing what is available", async () => {
    mocks.getExportFiles.mockResolvedValue({
      files: [{ name: "accounts_2026-07-13.csv.gz", href: "https://s3/a" }],
    });

    await expect(
      downloadExportFile("2026-07-13", (name) =>
        name.includes("subscriptions"),
      ),
    ).rejects.toThrow("found 0. Available: accounts_2026-07-13.csv.gz");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("throws when multiple files match", async () => {
    mocks.getExportFiles.mockResolvedValue({
      files: [
        { name: "subscriptions_v7.csv.gz", href: "https://s3/a" },
        { name: "subscriptions_v6.csv.gz", href: "https://s3/b" },
      ],
    });

    await expect(
      downloadExportFile("2026-07-13", (name) =>
        name.includes("subscriptions"),
      ),
    ).rejects.toThrow("found 2");
  });

  it("throws when the download response is not ok", async () => {
    mocks.getExportFiles.mockResolvedValue({
      files: [
        { name: "subscriptions_v7_2026-07-13.csv.gz", href: "https://s3/a" },
      ],
    });
    mocks.fetch.mockResolvedValue(new Response(null, { status: 403 }));

    await expect(
      downloadExportFile("2026-07-13", (name) =>
        name.includes("subscriptions"),
      ),
    ).rejects.toThrow("download failed");
  });
});
