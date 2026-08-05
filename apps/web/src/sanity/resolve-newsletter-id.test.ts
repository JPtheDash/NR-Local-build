import { describe, expect, it } from "vitest";

import { resolveNewsletterId } from "@/sanity/resolve-newsletter-id";

describe("resolveNewsletterId", () => {
  it("accepts a known Newsletter ID", () => {
    expect(resolveNewsletterId("morning-jolt")).toBe("morning-jolt");
  });

  it("trims surrounding whitespace", () => {
    expect(resolveNewsletterId("  corner  ")).toBe("corner");
  });

  it("drops a Sanity document id, which is what a reference dereferences to", () => {
    expect(
      resolveNewsletterId("f8c1b0e2-4a3d-4c8e-9b1a-2d3e4f5a6b7c"),
    ).toBeUndefined();
  });

  it("drops an unknown id rather than forwarding it to the capture endpoint", () => {
    expect(resolveNewsletterId("capital-matters")).toBeUndefined();
  });

  it("drops an empty or missing value", () => {
    expect(resolveNewsletterId("")).toBeUndefined();
    expect(resolveNewsletterId(null)).toBeUndefined();
    expect(resolveNewsletterId(undefined)).toBeUndefined();
  });
});
