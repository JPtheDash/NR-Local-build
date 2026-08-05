import { describe, expect, it } from "vitest";

import { isKnownNewsletterId, NEWSLETTER_IDS } from "./newsletter-ids";

describe("isKnownNewsletterId", () => {
  it("accepts every supported newsletter id", () => {
    expect(NEWSLETTER_IDS).toEqual([
      "corner",
      "weekly",
      "morning-jolt",
      "the-daily",
    ]);
    expect(isKnownNewsletterId("corner")).toBe(true);
    expect(isKnownNewsletterId("weekly")).toBe(true);
    expect(isKnownNewsletterId("morning-jolt")).toBe(true);
    expect(isKnownNewsletterId("the-daily")).toBe(true);
  });

  it("rejects values outside the closed set", () => {
    expect(isKnownNewsletterId("the-weekly")).toBe(false);
    expect(isKnownNewsletterId("Corner")).toBe(false);
    expect(isKnownNewsletterId("")).toBe(false);
  });
});
