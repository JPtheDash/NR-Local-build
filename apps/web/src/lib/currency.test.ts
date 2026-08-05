import { describe, expect, it } from "vitest";

import { computeDiscountPercent, formatCents } from "@/lib/currency";

describe("formatCents", () => {
  it("formats whole dollar amounts without decimal places", () => {
    expect(formatCents(1000)).toBe("$10");
  });

  it("formats amounts with cents", () => {
    expect(formatCents(999)).toBe("$9.99");
  });

  it("formats zero", () => {
    expect(formatCents(0)).toBe("$0");
  });
});

describe("computeDiscountPercent", () => {
  it("returns the discount percent when a coupon reduces the price", () => {
    // $9.99 subtotal, $8.99 total, no tax → 10% discount
    expect(computeDiscountPercent(999, 899, null)).toBe(10);
  });

  it("accounts for tax when computing the discount", () => {
    // $9.99 subtotal, $9.88 total with $0.89 tax → discount = 999 - 988 + 89 = 100 → 10%
    expect(computeDiscountPercent(999, 988, 89)).toBe(10);
  });

  it("returns null when there is no discount", () => {
    expect(computeDiscountPercent(999, 999, null)).toBeNull();
  });

  it("returns null when subtotal is zero", () => {
    expect(computeDiscountPercent(0, 0, null)).toBeNull();
  });
});
