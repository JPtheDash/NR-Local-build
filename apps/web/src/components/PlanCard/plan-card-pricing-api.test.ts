import { describe, expect, it, vi } from "vitest";

import type * as RecurlyClientModule from "@/lib/recurly/client";

const { mockGetPlan, mockPreviewPurchase, mockIsRecurlyConfigured } =
  vi.hoisted(() => ({
    mockGetPlan: vi.fn(),
    mockPreviewPurchase: vi.fn(),
    mockIsRecurlyConfigured: vi.fn(() => true),
  }));

vi.mock("@/lib/recurly/client", async (importOriginal) => {
  const original = await importOriginal<typeof RecurlyClientModule>();
  return {
    ...original,
    isRecurlyConfigured: mockIsRecurlyConfigured,
    getRecurlyClient: () => ({
      getPlan: mockGetPlan,
      previewPurchase: mockPreviewPurchase,
    }),
  };
});

vi.mock("next-i18next/server", () => ({
  getT: vi.fn(() =>
    Promise.resolve({
      t: (key: string, options?: Record<string, unknown>) => {
        const price =
          typeof options?.price === "number" ||
          typeof options?.price === "string"
            ? String(options.price)
            : "";
        if (key === "planCard.pricePerMonth") {
          return `${price}/month`;
        }
        if (key === "planCard.pricePerYear") {
          return `${price}/year`;
        }
        return key;
      },
    }),
  ),
}));

import { fetchPlanCardPricing } from "@/components/PlanCard/plan-card-pricing-api";

describe("fetchPlanCardPricing", () => {
  it("returns empty when Recurly is not configured", async () => {
    mockIsRecurlyConfigured.mockReturnValueOnce(false);

    expect(await fetchPlanCardPricing("monthly-plan")).toEqual({});
  });

  it("returns formatted monthly price", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });

    expect(await fetchPlanCardPricing("monthly-plan")).toEqual({
      price: "$4/month",
    });
  });

  it("formats a price with cents to two decimal places", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 10.5 }],
      intervalUnit: "months",
      intervalLength: 1,
    });

    expect(await fetchPlanCardPricing("monthly-plan")).toEqual({
      price: "$10.50/month",
    });
  });

  it("returns formatted annual price", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 40 }],
      intervalUnit: "months",
      intervalLength: 12,
    });

    expect(await fetchPlanCardPricing("annual-plan")).toEqual({
      price: "$40/year",
    });
  });

  it("returns discounted price and strikethrough when coupon reduces the amount", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });
    mockPreviewPurchase.mockResolvedValue({
      chargeInvoice: { subtotalAfterDiscount: 2 },
    });

    expect(await fetchPlanCardPricing("monthly-plan", "SAVE50")).toEqual({
      price: "$2/month",
      discountPrice: "$4/month",
    });
  });

  it("returns only base price when coupon does not reduce the amount", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });
    mockPreviewPurchase.mockRejectedValue(new Error("Invalid coupon"));

    expect(await fetchPlanCardPricing("monthly-plan", "EXPIRED")).toEqual({
      price: "$4/month",
    });
  });
});
