import { describe, expect, it } from "vitest";

import { computeArticleChecksum, crc32Hex } from "./checksum";

describe("crc32Hex", () => {
  it("matches the known CRC32 of a reference string", () => {
    // Standard CRC-32 test vector.
    expect(crc32Hex("123456789")).toBe("cbf43926");
  });

  it("returns the empty-input CRC32", () => {
    expect(crc32Hex("")).toBe("00000000");
  });
});

describe("computeArticleChecksum", () => {
  const documentJson = JSON.stringify({
    version: "1.11",
    title: "Hello",
    metadata: {
      excerpt: "A summary",
      dateCreated: "2026-03-01T10:00:00.000Z",
      dateModified: "2026-03-06T09:00:00.000Z",
      datePublished: "2026-03-05T14:30:00.000Z",
      generatorVersion: "1.0.0",
    },
  });

  it("is deterministic for identical inputs", () => {
    const first = computeArticleChecksum(documentJson, "{}", [
      "https://a.example.com/1.jpg",
    ]);
    const second = computeArticleChecksum(documentJson, "{}", [
      "https://a.example.com/1.jpg",
    ]);
    expect(first).toBe(second);
  });

  it("ignores volatile metadata date and generator fields", () => {
    const changedDates = JSON.stringify({
      version: "1.11",
      title: "Hello",
      metadata: {
        excerpt: "A summary",
        dateCreated: "2027-01-01T00:00:00.000Z",
        dateModified: "2027-01-02T00:00:00.000Z",
        datePublished: "2027-01-03T00:00:00.000Z",
        generatorVersion: "9.9.9",
      },
    });
    expect(computeArticleChecksum(changedDates, "{}", [])).toBe(
      computeArticleChecksum(documentJson, "{}", []),
    );
  });

  it("changes when document content changes", () => {
    const changedTitle = documentJson.replace("Hello", "Goodbye");
    expect(computeArticleChecksum(changedTitle, "{}", [])).not.toBe(
      computeArticleChecksum(documentJson, "{}", []),
    );
  });

  it("changes when request metadata changes", () => {
    expect(
      computeArticleChecksum(documentJson, '{"isPreview":true}', []),
    ).not.toBe(computeArticleChecksum(documentJson, "{}", []));
  });

  it("is independent of bundle URL order", () => {
    expect(
      computeArticleChecksum(documentJson, "{}", [
        "https://b.example.com/2.jpg",
        "https://a.example.com/1.jpg",
      ]),
    ).toBe(
      computeArticleChecksum(documentJson, "{}", [
        "https://a.example.com/1.jpg",
        "https://b.example.com/2.jpg",
      ]),
    );
  });

  it("changes when a bundle URL is added", () => {
    expect(
      computeArticleChecksum(documentJson, "{}", [
        "https://a.example.com/1.jpg",
      ]),
    ).not.toBe(computeArticleChecksum(documentJson, "{}", []));
  });
});
