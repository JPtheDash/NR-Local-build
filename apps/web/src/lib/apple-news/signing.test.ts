import { createHmac } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  buildAuthorizationHeader,
  buildCanonicalRequest,
  formatSigningDate,
} from "@/lib/apple-news/signing";

const KEY_ID = "1e3gfc99-e845-4b33-a4b0-c583a2c4d668";
const SECRET = Buffer.from("apple-news-shared-secret-bytes").toString("base64");
const DATE = "2026-07-01T14:23:05+00:00";
const GET_URL = "https://news-api.apple.com/channels/chan-1";
const POST_URL = "https://news-api.apple.com/channels/chan-1/articles";
const CONTENT_TYPE =
  "multipart/form-data; boundary=aabbccddeeff00112233445566778899";

describe("buildCanonicalRequest", () => {
  it("concatenates method, url, and date for a GET request", () => {
    const canonical = buildCanonicalRequest({
      method: "GET",
      url: GET_URL,
      date: DATE,
    });
    expect(canonical.toString("utf8")).toBe(`GET${GET_URL}${DATE}`);
  });

  it("appends content type and raw body bytes for a POST request", () => {
    const body = Buffer.from([0x00, 0x01, 0xfe, 0xff]);
    const canonical = buildCanonicalRequest({
      method: "POST",
      url: POST_URL,
      date: DATE,
      contentType: CONTENT_TYPE,
      body,
    });
    const expected = Buffer.concat([
      Buffer.from(`POST${POST_URL}${DATE}${CONTENT_TYPE}`, "utf8"),
      body,
    ]);
    expect(canonical.equals(expected)).toBe(true);
  });
});

describe("buildAuthorizationHeader", () => {
  it("produces the exact known-vector header for a GET request", () => {
    const expectedSignature = createHmac(
      "sha256",
      Buffer.from(SECRET, "base64"),
    )
      .update(Buffer.from(`GET${GET_URL}${DATE}`, "utf8"))
      .digest("base64");

    const header = buildAuthorizationHeader({
      keyId: KEY_ID,
      secret: SECRET,
      method: "GET",
      url: GET_URL,
      date: DATE,
    });

    expect(header).toBe(
      `HHMAC; key=${KEY_ID}; signature=${expectedSignature}; date=${DATE}`,
    );
  });

  it("signs the content type and body for a POST request", () => {
    const body = Buffer.from('{"title":"Hello"}', "utf8");
    const expectedSignature = createHmac(
      "sha256",
      Buffer.from(SECRET, "base64"),
    )
      .update(
        Buffer.concat([
          Buffer.from(`POST${POST_URL}${DATE}${CONTENT_TYPE}`, "utf8"),
          body,
        ]),
      )
      .digest("base64");

    const header = buildAuthorizationHeader({
      keyId: KEY_ID,
      secret: SECRET,
      method: "POST",
      url: POST_URL,
      date: DATE,
      contentType: CONTENT_TYPE,
      body,
    });

    expect(header).toBe(
      `HHMAC; key=${KEY_ID}; signature=${expectedSignature}; date=${DATE}`,
    );
  });

  it("matches the HHMAC header structure with a base64 signature", () => {
    const header = buildAuthorizationHeader({
      keyId: KEY_ID,
      secret: SECRET,
      method: "GET",
      url: GET_URL,
      date: DATE,
    });

    expect(header.startsWith(`HHMAC; key=${KEY_ID}; signature=`)).toBe(true);
    expect(header).toMatch(
      /^HHMAC; key=[^;]+; signature=[A-Za-z0-9+/]+={0,2}; date=\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+00:00$/,
    );
  });

  it("produces different signatures for GET and POST of the same url", () => {
    const getHeader = buildAuthorizationHeader({
      keyId: KEY_ID,
      secret: SECRET,
      method: "GET",
      url: POST_URL,
      date: DATE,
    });
    const postHeader = buildAuthorizationHeader({
      keyId: KEY_ID,
      secret: SECRET,
      method: "POST",
      url: POST_URL,
      date: DATE,
      contentType: CONTENT_TYPE,
      body: Buffer.from("{}", "utf8"),
    });
    expect(getHeader).not.toBe(postHeader);
  });
});

describe("formatSigningDate", () => {
  it("formats with second precision and a +00:00 offset", () => {
    const formatted = formatSigningDate(new Date("2026-07-01T14:23:05.987Z"));
    expect(formatted).toBe("2026-07-01T14:23:05+00:00");
  });

  it("never uses the Z suffix", () => {
    const formatted = formatSigningDate(new Date("2025-01-31T23:59:59.000Z"));
    expect(formatted).toBe("2025-01-31T23:59:59+00:00");
    expect(formatted.includes("Z")).toBe(false);
  });
});
