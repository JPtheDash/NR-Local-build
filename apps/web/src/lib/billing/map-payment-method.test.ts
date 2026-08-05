import { describe, expect, it } from "vitest";

import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { primaryStoredPaymentMethod } from "@/lib/billing/map-payment-method";

const visa: StoredPaymentMethod = {
  billingInfoId: "bi_visa",
  type: "card",
  brand: "visa",
  last4: "4242",
  isDefault: false,
};

const defaultAmex: StoredPaymentMethod = {
  billingInfoId: "bi_amex",
  type: "card",
  brand: "amex",
  last4: "0005",
  isDefault: true,
};

describe("primaryStoredPaymentMethod", () => {
  it("prefers the default method", () => {
    expect(primaryStoredPaymentMethod([visa, defaultAmex])).toBe(defaultAmex);
  });

  it("falls back to the first method when none is default", () => {
    expect(primaryStoredPaymentMethod([visa])).toBe(visa);
  });

  it("returns null when there are no methods", () => {
    expect(primaryStoredPaymentMethod([])).toBeNull();
  });
});
