import { describe, expect, it } from "vitest";

import {
  cardListItemCount,
  isCardListSlotType,
  isSlotType,
  validateCardListLength,
} from "./high-density-content-package-slot";

describe("isCardListSlotType", () => {
  it("returns true for standard and small card list slot types", () => {
    expect(isCardListSlotType({ slotType: "standardCardList" })).toBe(true);
    expect(isCardListSlotType({ slotType: "smallCardList" })).toBe(true);
  });

  it("returns false for video card slots", () => {
    expect(isCardListSlotType({ slotType: "videoCard" })).toBe(false);
    expect(isCardListSlotType({})).toBe(false);
  });
});

describe("cardListItemCount", () => {
  it("counts items from the active card list field", () => {
    expect(
      cardListItemCount({
        slotType: "standardCardList",
        standardCardList: [{ _ref: "article-1" }, { _ref: "article-2" }],
      }),
    ).toBe(2);
    expect(
      cardListItemCount({
        slotType: "smallCardList",
        smallCardList: [{ _ref: "article-1" }],
      }),
    ).toBe(1);
  });

  it("returns zero for video card slots", () => {
    expect(
      cardListItemCount({
        slotType: "videoCard",
        standardCardList: [{ _ref: "article-1" }],
      }),
    ).toBe(0);
  });
});

describe("isSlotType", () => {
  it("matches the selected slot type", () => {
    expect(isSlotType({ slotType: "videoCard" }, "videoCard")).toBe(true);
    expect(isSlotType({ slotType: "videoCard" }, "smallCardList")).toBe(false);
  });
});

describe("validateCardListLength", () => {
  it("allows empty and partial card lists", () => {
    expect(validateCardListLength([], "Standard card list")).toBe(true);
    expect(
      validateCardListLength([{ _ref: "article-1" }], "Small card list"),
    ).toBe(true);
  });

  it("rejects lists with more than four items", () => {
    expect(
      validateCardListLength(
        Array.from({ length: 5 }, (_, index) => ({ _ref: `article-${index}` })),
        "Standard card list",
      ),
    ).toBe("Standard card list allows a maximum of 4 items");
  });
});
