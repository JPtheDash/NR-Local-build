import { describe, expect, it } from "vitest";

import { isRelativeUrl, safeRedirectTarget } from "./redirect";

describe("isRelativeUrl", () => {
  it("returns true for a same-origin relative path", () => {
    expect(isRelativeUrl("/account/settings")).toBe(true);
    expect(isRelativeUrl("/")).toBe(true);
  });

  it("returns false when no value is given", () => {
    expect(isRelativeUrl(null)).toBe(false);
    expect(isRelativeUrl(undefined)).toBe(false);
    expect(isRelativeUrl("")).toBe(false);
  });

  it("returns false for protocol-relative, backslash, and absolute URLs", () => {
    expect(isRelativeUrl("//evil.com")).toBe(false);
    expect(isRelativeUrl(String.raw`/\evil.com`)).toBe(false);
    expect(isRelativeUrl("https://evil.com")).toBe(false);
    expect(isRelativeUrl("evil.com")).toBe(false);
  });
});

describe("safeRedirectTarget", () => {
  it("returns a same-origin relative path unchanged", () => {
    expect(safeRedirectTarget("/account/settings")).toBe("/account/settings");
    expect(safeRedirectTarget("/")).toBe("/");
    expect(safeRedirectTarget("/articles?page=2")).toBe("/articles?page=2");
  });

  it("defaults to the site root when no value is given", () => {
    expect(safeRedirectTarget(null)).toBe("/");
    expect(safeRedirectTarget("")).toBe("/");
  });

  it("defaults to the site root when the value is missing entirely", () => {
    const value: string | null | undefined = undefined;
    expect(safeRedirectTarget(value)).toBe("/");
  });

  it("rejects protocol-relative, backslash, and absolute URLs", () => {
    expect(safeRedirectTarget("//evil.com")).toBe("/");
    expect(safeRedirectTarget(String.raw`/\evil.com`)).toBe("/");
    expect(safeRedirectTarget("https://evil.com")).toBe("/");
    expect(safeRedirectTarget("evil.com")).toBe("/");
  });
});
