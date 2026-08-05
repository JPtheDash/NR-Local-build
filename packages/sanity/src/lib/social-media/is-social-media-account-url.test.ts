import { describe, expect, it } from "vitest";

import { isSocialMediaAccountUrl } from "./is-social-media-account-url";

describe("isSocialMediaAccountUrl", () => {
  it("accepts http URLs for website", () => {
    expect(isSocialMediaAccountUrl("website", "https://example.com")).toBe(
      true,
    );
  });

  it("accepts http URLs for twitter", () => {
    expect(isSocialMediaAccountUrl("twitter", "https://x.com/nro")).toBe(true);
  });

  it("accepts email values for the email platform", () => {
    expect(isSocialMediaAccountUrl("email", "user@example.com")).toBe(true);
  });

  it("rejects mailto-prefixed values for the email platform", () => {
    expect(isSocialMediaAccountUrl("email", "mailto:user@example.com")).toBe(
      false,
    );
  });

  it("rejects http URLs for the email platform", () => {
    expect(isSocialMediaAccountUrl("email", "https://example.com")).toBe(false);
  });

  it("rejects email values for non-email platforms", () => {
    expect(isSocialMediaAccountUrl("twitter", "user@example.com")).toBe(false);
  });

  it("defaults to http URL rules when platform is undefined", () => {
    expect(isSocialMediaAccountUrl(undefined, "https://example.com")).toBe(
      true,
    );
  });
});
