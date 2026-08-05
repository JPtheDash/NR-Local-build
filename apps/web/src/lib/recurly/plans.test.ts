import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetPlan, mockPreviewPurchase } = vi.hoisted(() => ({
  mockGetPlan: vi.fn(),
  mockPreviewPurchase: vi.fn(),
}));

vi.mock("@/lib/recurly/client", async (importOriginal) => {
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports -- inline import() is required inside a vi.mock factory generic
  const actual = await importOriginal<typeof import("@/lib/recurly/client")>();
  return {
    ...actual,
    isRecurlyConfigured: vi.fn(),
    getRecurlyClient: vi.fn(() => ({
      getPlan: mockGetPlan,
      previewPurchase: mockPreviewPurchase,
    })),
  };
});

import { isRecurlyConfigured } from "@/lib/recurly/client";
import { fetchRecurlyPlanPricing } from "@/lib/recurly/plans";

describe("fetchRecurlyPlanPricing", () => {
  beforeEach(() => {
    vi.mocked(isRecurlyConfigured).mockReturnValue(true);
  });

  it("returns null when Recurly is not configured", async () => {
    vi.mocked(isRecurlyConfigured).mockReturnValue(false);

    expect(await fetchRecurlyPlanPricing("monthly-plan")).toBeNull();
  });

  it("returns null when plan has no USD pricing", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "GBP", unitAmount: 3 }],
      intervalUnit: "months",
      intervalLength: 1,
    });

    expect(await fetchRecurlyPlanPricing("gbp-plan")).toBeNull();
  });

  it("returns base pricing for a monthly plan", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });

    expect(await fetchRecurlyPlanPricing("monthly-plan")).toEqual({
      unitAmount: 4,
      intervalUnit: "months",
      intervalLength: 1,
    });
  });

  it("returns base pricing for an annual plan", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 40 }],
      intervalUnit: "months",
      intervalLength: 12,
    });

    expect(await fetchRecurlyPlanPricing("annual-plan")).toEqual({
      unitAmount: 40,
      intervalUnit: "months",
      intervalLength: 12,
    });
  });

  it("falls back to the first ramp interval's price when base unitAmount is omitted", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: null }],
      intervalUnit: "months",
      intervalLength: 1,
      rampIntervals: [
        {
          startingBillingCycle: 1,
          currencies: [{ currency: "USD", unitAmount: 7 }],
        },
        {
          startingBillingCycle: 13,
          currencies: [{ currency: "USD", unitAmount: 12 }],
        },
      ],
    });

    expect(await fetchRecurlyPlanPricing("ramp-plan")).toEqual({
      unitAmount: 7,
      intervalUnit: "months",
      intervalLength: 1,
    });
  });

  it("returns null when a ramp plan has no USD ramp interval either", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: null }],
      intervalUnit: "months",
      intervalLength: 1,
      rampIntervals: [
        {
          startingBillingCycle: 1,
          currencies: [{ currency: "GBP", unitAmount: 5 }],
        },
      ],
    });

    expect(await fetchRecurlyPlanPricing("ramp-plan-gbp")).toBeNull();
  });

  it("skips coupon preview when coupon code is empty string", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });

    await fetchRecurlyPlanPricing("monthly-plan", "");

    expect(mockPreviewPurchase).not.toHaveBeenCalled();
  });

  it("skips coupon preview when coupon code is whitespace only", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });

    await fetchRecurlyPlanPricing("monthly-plan", "   ");

    expect(mockPreviewPurchase).not.toHaveBeenCalled();
  });

  it("includes couponDiscountedAmount when coupon reduces the price", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });
    mockPreviewPurchase.mockResolvedValue({
      chargeInvoice: { subtotalAfterDiscount: 2 },
    });

    expect(await fetchRecurlyPlanPricing("monthly-plan", "SAVE50")).toEqual({
      unitAmount: 4,
      intervalUnit: "months",
      intervalLength: 1,
      couponDiscountedAmount: 2,
    });
  });

  it("returns base pricing when coupon does not reduce the price", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });
    mockPreviewPurchase.mockResolvedValue({
      chargeInvoice: { subtotalAfterDiscount: 4 },
    });

    expect(await fetchRecurlyPlanPricing("monthly-plan", "EXPIRED")).toEqual({
      unitAmount: 4,
      intervalUnit: "months",
      intervalLength: 1,
    });
  });

  it("returns base pricing when coupon preview call fails", async () => {
    mockGetPlan.mockResolvedValue({
      currencies: [{ currency: "USD", unitAmount: 4 }],
      intervalUnit: "months",
      intervalLength: 1,
    });
    mockPreviewPurchase.mockRejectedValue(new Error("Invalid coupon"));

    expect(await fetchRecurlyPlanPricing("monthly-plan", "INVALID")).toEqual({
      unitAmount: 4,
      intervalUnit: "months",
      intervalLength: 1,
    });
  });
});
