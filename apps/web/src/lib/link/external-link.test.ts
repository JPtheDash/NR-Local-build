import { describe, expect, it } from "vitest";

import { getExternalLinkProps, isExternalUrl } from "@/lib/link/external-link";

describe("isExternalUrl", () => {
  it("returns false for internal paths", () => {
    expect(isExternalUrl("/latest")).toBe(false);
    expect(isExternalUrl(null)).toBe(false);
  });

  it("returns true for absolute URLs", () => {
    expect(isExternalUrl("https://example.com")).toBe(true);
    expect(isExternalUrl("//example.com")).toBe(true);
  });
});

describe("getExternalLinkProps", () => {
  it("opens explicit new-tab links in a new tab", () => {
    expect(getExternalLinkProps("/latest", true)).toEqual({
      target: "_blank",
      rel: "noopener noreferrer",
    });
  });

  it("keeps same-tab links internal even when the href is external", () => {
    expect(getExternalLinkProps("https://example.com", false)).toEqual({});
  });

  it("opens external hrefs in a new tab when openInNewTab is omitted", () => {
    expect(getExternalLinkProps("https://example.com")).toEqual({
      target: "_blank",
      rel: "noopener noreferrer",
    });
  });
});
