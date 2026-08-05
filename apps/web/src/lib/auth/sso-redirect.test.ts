import { describe, expect, it } from "vitest";

import { buildSsoCallbackUrl, currentPagePath } from "@/lib/auth/sso-redirect";

describe("buildSsoCallbackUrl", () => {
  it("carries a relative destination through as a query parameter", () => {
    expect(buildSsoCallbackUrl("/account/settings")).toBe(
      "/sso-callback?redirect_url=%2Faccount%2Fsettings",
    );
  });

  it("preserves the query string of the originating page", () => {
    expect(
      buildSsoCallbackUrl("/checkout?plan=nrplus-monthly&coupon=SAVE"),
    ).toBe(
      "/sso-callback?redirect_url=%2Fcheckout%3Fplan%3Dnrplus-monthly%26coupon%3DSAVE",
    );
  });

  it("discards an absolute destination", () => {
    expect(buildSsoCallbackUrl("https://evil.example.com/steal")).toBe(
      "/sso-callback?redirect_url=%2F",
    );
  });

  it("discards a protocol-relative destination", () => {
    expect(buildSsoCallbackUrl("//evil.example.com/steal")).toBe(
      "/sso-callback?redirect_url=%2F",
    );
  });

  it("discards a backslash-prefixed destination", () => {
    expect(buildSsoCallbackUrl(String.raw`/\evil.example.com`)).toBe(
      "/sso-callback?redirect_url=%2F",
    );
  });

  it("falls back to the site root for an empty destination", () => {
    expect(buildSsoCallbackUrl("")).toBe("/sso-callback?redirect_url=%2F");
  });
});

describe("currentPagePath", () => {
  it("falls back to the site root when there is no browser location", () => {
    expect(currentPagePath()).toBe("/");
  });
});
