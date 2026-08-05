import { describe, expect, it } from "vitest";

import { buildMultipartBody, generateBoundary } from "@/lib/apple-news/mime";

const BOUNDARY = "aabbccddeeff00112233445566778899";
const ARTICLE_JSON = '{"title":"Hello World"}';

describe("generateBoundary", () => {
  it("returns 32 lowercase hex characters", () => {
    const boundary = generateBoundary();
    expect(boundary).toMatch(/^[0-9a-f]{32}$/);
  });

  it("returns a different boundary each call", () => {
    const first = generateBoundary();
    const second = generateBoundary();
    expect(first).not.toBe(second);
  });
});

describe("buildMultipartBody", () => {
  it("builds a byte-exact body with metadata, article, and bundle parts", () => {
    const metadata = { data: { isPreview: true } };
    const metadataJson = JSON.stringify(metadata);
    const bundleData = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

    const body = buildMultipartBody({
      boundary: BOUNDARY,
      metadata,
      articleJson: ARTICLE_JSON,
      bundles: [
        {
          name: "Hero Image.jpg",
          filename: "images/Hero Image.jpg",
          data: bundleData,
        },
      ],
    });

    const expected = Buffer.concat([
      Buffer.from(
        `--${BOUNDARY}\r\n` +
          "Content-Type: application/json\r\n" +
          "Content-Disposition: form-data; name=metadata\r\n" +
          "\r\n" +
          `${metadataJson}\r\n` +
          `--${BOUNDARY}\r\n` +
          "Content-Type: application/json\r\n" +
          `Content-Disposition: form-data; name=my_article; filename=article.json; size=${Buffer.byteLength(ARTICLE_JSON)}\r\n` +
          "\r\n" +
          `${ARTICLE_JSON}\r\n` +
          `--${BOUNDARY}\r\n` +
          "Content-Type: application/octet-stream\r\n" +
          "Content-Disposition: form-data; name=heroimagejpg; filename=Hero Image.jpg; size=4\r\n" +
          "\r\n",
        "utf8",
      ),
      bundleData,
      Buffer.from(`\r\n--${BOUNDARY}--`, "utf8"),
    ]);

    expect(body.equals(expected)).toBe(true);
  });

  it("omits the metadata part when metadata is undefined", () => {
    const body = buildMultipartBody({
      boundary: BOUNDARY,
      articleJson: ARTICLE_JSON,
      bundles: [],
    });
    const text = body.toString("utf8");
    expect(text).not.toContain("name=metadata");
    expect(
      text.startsWith(
        `--${BOUNDARY}\r\nContent-Type: application/json\r\nContent-Disposition: form-data; name=my_article; filename=article.json; size=${Buffer.byteLength(ARTICLE_JSON)}\r\n\r\n${ARTICLE_JSON}\r\n`,
      ),
    ).toBe(true);
  });

  it("omits the metadata part when metadata data is empty", () => {
    const body = buildMultipartBody({
      boundary: BOUNDARY,
      metadata: { data: {} },
      articleJson: ARTICLE_JSON,
      bundles: [],
    });
    expect(body.toString("utf8")).not.toContain("name=metadata");
  });

  it("uses the article byte length for multibyte article json", () => {
    const articleJson = '{"title":"Héllo"}';
    const body = buildMultipartBody({
      boundary: BOUNDARY,
      articleJson,
      bundles: [],
    });
    expect(body.toString("utf8")).toContain(
      `name=my_article; filename=article.json; size=${Buffer.byteLength(articleJson, "utf8")}`,
    );
  });

  it("ends with the closing delimiter and no trailing CRLF", () => {
    const body = buildMultipartBody({
      boundary: BOUNDARY,
      articleJson: ARTICLE_JSON,
      bundles: [],
    });
    const closing = `--${BOUNDARY}--`;
    expect(body.subarray(-closing.length).toString("utf8")).toBe(closing);
  });

  it("orders parts as metadata, article, then bundles", () => {
    const body = buildMultipartBody({
      boundary: BOUNDARY,
      metadata: { data: { isHidden: false } },
      articleJson: ARTICLE_JSON,
      bundles: [
        { name: "photo.png", filename: "photo.png", data: Buffer.from([1]) },
      ],
    });
    const text = body.toString("utf8");
    const metadataIndex = text.indexOf("name=metadata");
    const articleIndex = text.indexOf("name=my_article");
    const bundleIndex = text.indexOf("name=photopng");
    expect(metadataIndex).toBeGreaterThan(-1);
    expect(articleIndex).toBeGreaterThan(metadataIndex);
    expect(bundleIndex).toBeGreaterThan(articleIndex);
  });

  it("labels bundle parts as octet-stream with sanitized name and basename", () => {
    const body = buildMultipartBody({
      boundary: BOUNDARY,
      articleJson: ARTICLE_JSON,
      bundles: [
        {
          name: "Chart 2 (Final).png",
          filename: "assets/charts/Chart 2 (Final).png",
          data: Buffer.from([9, 9]),
        },
      ],
    });
    const text = body.toString("utf8");
    expect(text).toContain("Content-Type: application/octet-stream");
    expect(text).toContain(
      "Content-Disposition: form-data; name=chart2finalpng; filename=Chart 2 (Final).png; size=2",
    );
  });
});
