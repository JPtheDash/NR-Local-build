import { describe, expect, it } from "vitest";

import { isEmailAddress, isHttpUrl, toMailtoHref } from "./validation";

describe("isHttpUrl", () => {
  it("accepts https URLs", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
  });

  it("accepts http URLs with paths and query strings", () => {
    // eslint-disable-next-line unicorn/prefer-https -- fixture verifying http:// itself is accepted
    expect(isHttpUrl("http://example.com/path?x=1")).toBe(true);
  });

  it("rejects non-http schemes", () => {
    expect(isHttpUrl("ftp://example.com")).toBe(false);
  });

  it("rejects mailto links", () => {
    expect(isHttpUrl("mailto:user@example.com")).toBe(false);
  });

  it("rejects malformed values", () => {
    expect(isHttpUrl("not-a-url")).toBe(false);
  });

  it("rejects empty strings", () => {
    expect(isHttpUrl("")).toBe(false);
  });
});

describe("isEmailAddress", () => {
  it("accepts a standard email address", () => {
    expect(isEmailAddress("user@example.com")).toBe(true);
  });

  it("rejects values without a domain", () => {
    expect(isEmailAddress("user@")).toBe(false);
  });

  it("rejects values without an @ symbol", () => {
    expect(isEmailAddress("user.example.com")).toBe(false);
  });

  it("rejects mailto links", () => {
    expect(isEmailAddress("mailto:user@example.com")).toBe(false);
  });

  it("rejects http URLs", () => {
    expect(isEmailAddress("https://example.com")).toBe(false);
  });

  it("rejects empty strings", () => {
    expect(isEmailAddress("")).toBe(false);
  });
});

describe("toMailtoHref", () => {
  it("prefixes a plain email with mailto", () => {
    expect(toMailtoHref("user@example.com")).toBe("mailto:user@example.com");
  });
});
