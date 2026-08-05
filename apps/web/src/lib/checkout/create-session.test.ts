import { errors as recurlyErrors } from "recurly";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetPlan = vi.hoisted(() => vi.fn());
const mockGetItem = vi.hoisted(() => vi.fn());
const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
const mockListStoredPaymentMethods = vi.hoisted(() => vi.fn());
const mockValidateBundleArticleIds = vi.hoisted(() => vi.fn());
const mockGetDonationConfiguration = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    APP_JWT_SECRET: "test-app-jwt-secret",
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
  },
}));

vi.mock("@/lib/recurly/client", () => ({
  recurlyCodeId: (code: string) => `code-${code}`,
  isRecurlyConfigured: mockIsRecurlyConfigured,
  getRecurlyClient: () => ({
    getPlan: mockGetPlan,
    getItem: mockGetItem,
  }),
}));

vi.mock("@/lib/billing/payment-methods", () => ({
  listStoredPaymentMethods: mockListStoredPaymentMethods,
}));

vi.mock("@/lib/pdf-bundle/validate-bundle-articles", () => ({
  validateBundleArticleIds: mockValidateBundleArticleIds,
}));

vi.mock("@/lib/donate/configuration", () => ({
  getDonationConfiguration: mockGetDonationConfiguration,
}));

import { createCheckoutSession } from "@/lib/checkout/create-session";

function recurlyNotFoundError(message: string, param: string) {
  return new recurlyErrors.NotFoundError(message, param, {});
}

beforeEach(() => {
  mockIsRecurlyConfigured.mockReturnValue(true);
  mockGetPlan.mockReset();
  mockGetItem.mockReset();
  mockListStoredPaymentMethods.mockReset();
  mockValidateBundleArticleIds.mockReset();
  mockGetDonationConfiguration.mockReset();
  mockGetDonationConfiguration.mockResolvedValue({
    id: "donation-config-1",
    donationItemCode: "otd",
    minimumCents: 100,
    maximumCents: 1_000_000,
    thresholdCents: 5000,
    giftItemCodes: ["nr-gift-book"],
  });
});

describe("createCheckoutSession", () => {
  it("returns NOT_FOUND when the plan does not exist in Recurly", async () => {
    mockGetPlan.mockRejectedValue(
      recurlyNotFoundError("Plan not found", "plan_id"),
    );

    const result = await createCheckoutSession(
      { kind: "plan", planCode: "nr-monthly" },
      null,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_FOUND",
    });
  });

  it("returns NOT_FOUND when the credit item does not exist in Recurly", async () => {
    mockGetItem.mockRejectedValue(
      recurlyNotFoundError("Item not found", "item_id"),
    );

    const result = await createCheckoutSession(
      { kind: "credits", creditItemCode: "nr-credits-10" },
      null,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_FOUND",
    });
  });

  it("refuses a pdf session for signed-out users", async () => {
    const result = await createCheckoutSession(
      { kind: "pdf", articleIds: ["article-1"] },
      null,
    );

    expect(result).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
    });
    expect(mockListStoredPaymentMethods).not.toHaveBeenCalled();
  });

  it("refuses a pdf session when no stored payment method exists", async () => {
    mockListStoredPaymentMethods.mockResolvedValue([]);

    const result = await createCheckoutSession(
      { kind: "pdf", articleIds: ["article-1"] },
      "user_1",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
    });
    expect(mockValidateBundleArticleIds).not.toHaveBeenCalled();
  });

  it("refuses a pdf session when the article ids are not published articles", async () => {
    mockListStoredPaymentMethods.mockResolvedValue([
      { billingInfoId: "bi_1", type: "card", isDefault: true },
    ]);
    mockValidateBundleArticleIds.mockResolvedValue(false);

    const result = await createCheckoutSession(
      { kind: "pdf", articleIds: ["article-1", "article-ghost"] },
      "user_1",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
    });
  });

  it("returns NOT_FOUND when the pdf bundle item is missing in Recurly", async () => {
    mockListStoredPaymentMethods.mockResolvedValue([
      { billingInfoId: "bi_1", type: "card", isDefault: true },
    ]);
    mockValidateBundleArticleIds.mockResolvedValue(true);
    mockGetItem.mockRejectedValue(
      recurlyNotFoundError("Item not found", "item_id"),
    );

    const result = await createCheckoutSession(
      { kind: "pdf", articleIds: ["article-1"] },
      "user_1",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_FOUND",
    });
    expect(mockGetItem).toHaveBeenCalledWith("code-pdf-article-bundle");
  });

  it("returns VALIDATION_ERROR for invalid donation amounts", async () => {
    const result = await createCheckoutSession(
      {
        kind: "donate",
        amountCents: 50,
        donationConfigurationId: "donation-config-1",
      },
      "user_1",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "VALIDATION_ERROR",
    });
    expect(mockGetItem).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the donation configuration does not exist", async () => {
    mockGetDonationConfiguration.mockResolvedValue(null);

    const result = await createCheckoutSession(
      {
        kind: "donate",
        amountCents: 5000,
        donationConfigurationId: "missing-config",
      },
      "user_1",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_FOUND",
    });
    expect(mockGetItem).not.toHaveBeenCalled();
  });

  it("returns NOT_FOUND when the donation item does not exist in Recurly", async () => {
    mockGetItem.mockRejectedValue(
      recurlyNotFoundError("Item not found", "item_id"),
    );

    const result = await createCheckoutSession(
      {
        kind: "donate",
        amountCents: 5000,
        donationConfigurationId: "donation-config-1",
      },
      "user_1",
    );

    expect(result).toMatchObject({
      ok: false,
      code: "NOT_FOUND",
    });
    expect(mockGetItem).toHaveBeenCalledWith("code-otd");
  });
});
