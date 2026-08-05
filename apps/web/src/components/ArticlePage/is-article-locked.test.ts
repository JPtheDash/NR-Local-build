import { describe, expect, it } from "vitest";

import { isArticleLocked } from "./is-article-locked";

describe("isArticleLocked", () => {
  it("is never locked when the article has no accessLevel", () => {
    expect(isArticleLocked(null, undefined)).toBe(false);
  });

  it("is locked when there is no ents param at all", () => {
    expect(isArticleLocked({ entitlementCode: "dca" }, undefined)).toBe(true);
  });

  it("is locked when the ents set doesn't include the required code", () => {
    expect(isArticleLocked({ entitlementCode: "dca" }, "none")).toBe(true);
  });

  it("is unlocked when the ents set includes the required code", () => {
    expect(isArticleLocked({ entitlementCode: "dca" }, "dca")).toBe(false);
  });

  it("is unlocked when the required code is one of several granted codes", () => {
    expect(isArticleLocked({ entitlementCode: "dca" }, "dca-otherscope")).toBe(
      false,
    );
  });
});
