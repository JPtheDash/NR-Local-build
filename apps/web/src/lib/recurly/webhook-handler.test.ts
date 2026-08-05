import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetSubscription = vi.hoisted(() => vi.fn());
const mockGetInvoice = vi.hoisted(() => vi.fn());
const mockGetAccount = vi.hoisted(() => vi.fn());
const mockGetPlan = vi.hoisted(() => vi.fn());
const mockCreateSubscriptionChange = vi.hoisted(() => vi.fn());
const mockListInvoiceLineItems = vi.hoisted(() => vi.fn());
const mockClerkClient = vi.hoisted(() => vi.fn());
const mockResolveClerkUserId = vi.hoisted(() => vi.fn());
const mockWriteLease = vi.hoisted(() => vi.fn());
const mockSendEndOfGiftEmail = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@/lib/identity", async (importOriginal) => ({
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
  ...((await importOriginal()) as Record<string, unknown>),
  resolveClerkUserIdFromRecurlyAccountId: mockResolveClerkUserId,
}));

vi.mock("@/lib/entitlements", () => ({
  writeLease: mockWriteLease,
}));

vi.mock("@/lib/email", () => ({
  sendEndOfGiftEmail: mockSendEndOfGiftEmail,
}));

vi.mock("@/lib/recurly/client", () => ({
  recurlyCodeId: (code: string) => `code-${code}`,
  getRecurlyClient: () => ({
    getSubscription: mockGetSubscription,
    getInvoice: mockGetInvoice,
    getAccount: mockGetAccount,
    getPlan: mockGetPlan,
    createSubscriptionChange: mockCreateSubscriptionChange,
    listInvoiceLineItems: mockListInvoiceLineItems,
  }),
}));

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { pdfBundles } from "@/lib/db/schema";
import { resetMeterStoreForTests } from "@/lib/meter-store";
import { dbStore } from "@/lib/db/store";
import { CONVERTS_TO_PLAN_CODE_FIELD } from "@/lib/recurly/intro-conversion";
import { handleRecurlyWebhook } from "@/lib/recurly/webhook-handler";

const BUNDLE_1 = "11111111-1111-4111-8111-111111111111";
const BUNDLE_2 = "22222222-2222-4222-8222-222222222222";

function mockGetInvoiceEmbedded(
  invoiceNumber: number | string,
  invoice: Record<string, unknown>,
) {
  mockGetInvoice.mockImplementation((invoiceId: string) => {
    expect(invoiceId).toBe(`number-${invoiceNumber}`);
    return Promise.resolve(invoice);
  });
}

beforeEach(async () => {
  resetMeterStoreForTests();
  await getDb().delete(pdfBundles);
  mockGetSubscription.mockReset();
  mockGetInvoice.mockReset();
  mockGetAccount.mockReset();
  mockGetPlan.mockReset();
  mockCreateSubscriptionChange.mockReset();
  mockListInvoiceLineItems.mockReset();
  mockResolveClerkUserId.mockReset();
  mockWriteLease.mockReset();
  mockSendEndOfGiftEmail.mockReset();

  mockResolveClerkUserId.mockResolvedValue("user_recipient");
  mockWriteLease.mockResolvedValue({
    ents: {},
    syncedAt: 1_700_000_000,
  });
  mockClerkClient.mockResolvedValue({
    users: {
      getUser: vi.fn().mockResolvedValue({
        primaryEmailAddress: { emailAddress: "recipient@example.com" },
      }),
    },
  });
});

describe("handleRecurlyWebhook", () => {
  it("ignores unknown event families", async () => {
    const result = await handleRecurlyWebhook({
      object_type: "account",
      event_type: "created",
    });

    expect(result).toEqual({ status: "ignored" });
    expect(mockWriteLease).not.toHaveBeenCalled();
  });

  it("writes the lease for subscription events", async () => {
    mockGetSubscription.mockResolvedValue({
      account: { id: "acc_123", email: "recipient@example.com" },
      plan: { code: "nr-monthly" },
    });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "renewed",
      uuid: "sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockGetSubscription).toHaveBeenCalledWith("uuid-sub-uuid");
    expect(mockWriteLease).toHaveBeenCalledWith("user_recipient");
  });

  it("queues end-of-gift email for expired gift subscriptions", async () => {
    mockGetSubscription.mockResolvedValue({
      account: { id: "acc_123", email: "recipient@example.com" },
      plan: { code: "nr-gift-monthly" },
    });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "expired",
      uuid: "gift-sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockWriteLease).toHaveBeenCalledWith("user_recipient");
    await vi.waitFor(() => {
      expect(mockSendEndOfGiftEmail).toHaveBeenCalledWith({
        recipientEmail: "recipient@example.com",
        clerkUserId: "user_recipient",
        planCode: "nr-gift-monthly",
        deduplicateId: "gift-sub-uuid:end_of_gift",
      });
    });
  });

  it("schedules the intro conversion for created subscription events", async () => {
    mockGetSubscription.mockResolvedValue({
      id: "sub_intro",
      state: "active",
      account: { id: "acc_123" },
      plan: { code: "nrplus-intro-6mo" },
    });
    mockGetPlan.mockResolvedValue({
      customFields: [
        { name: CONVERTS_TO_PLAN_CODE_FIELD, value: "nrplus-monthly" },
      ],
    });
    mockCreateSubscriptionChange.mockResolvedValue({ id: "change_1" });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "created",
      uuid: "intro-sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockCreateSubscriptionChange).toHaveBeenCalledWith("sub_intro", {
      planCode: "nrplus-monthly",
      timeframe: "term_end",
    });
  });

  it("does not re-attach the conversion for canceled subscriptions", async () => {
    mockGetSubscription.mockResolvedValue({
      id: "sub_intro",
      state: "canceled",
      account: { id: "acc_123" },
      plan: { code: "nrplus-intro-6mo" },
      pendingChange: null,
    });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "canceled",
      uuid: "intro-sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockGetPlan).not.toHaveBeenCalled();
    expect(mockCreateSubscriptionChange).not.toHaveBeenCalled();
  });

  it("re-attaches the conversion when a subscription is reactivated", async () => {
    mockGetSubscription.mockResolvedValue({
      id: "sub_intro",
      state: "active",
      account: { id: "acc_123" },
      plan: { code: "nrplus-intro-6mo" },
      pendingChange: null,
    });
    mockGetPlan.mockResolvedValue({
      customFields: [
        { name: CONVERTS_TO_PLAN_CODE_FIELD, value: "nrplus-monthly" },
      ],
    });
    mockCreateSubscriptionChange.mockResolvedValue({ id: "change_2" });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "reactivated",
      uuid: "intro-sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockCreateSubscriptionChange).toHaveBeenCalledWith("sub_intro", {
      planCode: "nrplus-monthly",
      timeframe: "term_end",
    });
  });

  it("preserves an unrelated pending change instead of overwriting it with the conversion", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockGetSubscription.mockResolvedValue({
      id: "sub_intro",
      state: "active",
      account: { id: "acc_123" },
      plan: { code: "nrplus-intro-6mo" },
      pendingChange: { plan: { code: "nrplus-annual" } },
    });
    mockGetPlan.mockResolvedValue({
      customFields: [
        { name: CONVERTS_TO_PLAN_CODE_FIELD, value: "nrplus-monthly" },
      ],
    });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "updated",
      uuid: "intro-sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockCreateSubscriptionChange).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro conversion conflicts with an existing pending change; leaving the pending change in place for manual review",
      expect.objectContaining({
        subscriptionId: "sub_intro",
        pendingPlanCode: "nrplus-annual",
        targetPlanCode: "nrplus-monthly",
      }),
    );
    consoleErrorSpy.mockRestore();
  });

  it("returns error when conversion scheduling fails so Recurly redelivers", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockGetSubscription.mockResolvedValue({
      id: "sub_intro",
      state: "active",
      account: { id: "acc_123" },
      plan: { code: "nrplus-intro-6mo" },
    });
    mockGetPlan.mockResolvedValue({
      customFields: [
        { name: CONVERTS_TO_PLAN_CODE_FIELD, value: "nrplus-monthly" },
      ],
    });
    mockCreateSubscriptionChange.mockRejectedValue(new Error("recurly down"));

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "created",
      uuid: "intro-sub-uuid",
    });

    expect(result).toEqual({ status: "error" });
    consoleErrorSpy.mockRestore();
  });

  it("logs a missed conversion when a renewed intro subscription needed scheduling", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockGetSubscription.mockResolvedValue({
      id: "sub_intro",
      state: "active",
      account: { id: "acc_123" },
      plan: { code: "nrplus-intro-6mo" },
      pendingChange: null,
    });
    mockGetPlan.mockResolvedValue({
      customFields: [
        { name: CONVERTS_TO_PLAN_CODE_FIELD, value: "nrplus-monthly" },
      ],
    });
    mockCreateSubscriptionChange.mockResolvedValue({ id: "change_3" });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "renewed",
      uuid: "intro-sub-uuid",
    });

    expect(result).toEqual({ status: "ok" });
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Intro plan subscription renewed without conversion; the intro fee was re-billed and needs a manual refund",
      expect.objectContaining({ subscriptionId: "sub_intro" }),
    );
    consoleErrorSpy.mockRestore();
  });

  it("grants credits for paid charge invoices with credit-pack line items", async () => {
    mockGetInvoiceEmbedded(1031, {
      id: "inv_123",
      account: { id: "acc_123" },
      lineItems: [{ itemCode: "nr-credits-10" }],
      hasMoreLineItems: false,
    });

    const result = await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1031,
    });

    expect(result).toEqual({ status: "ok" });
  });

  it("deduplicates credit grants by invoice id", async () => {
    mockGetInvoiceEmbedded(1031, {
      id: "inv_123",
      account: { id: "acc_123" },
      lineItems: [{ itemCode: "nr-credits-10" }],
      hasMoreLineItems: false,
    });

    await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1031,
    });
    await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1031,
    });

    const { getMeterStore } = await import("@/lib/meter-store");
    await expect(getMeterStore().getCredits("user_recipient")).resolves.toBe(
      10,
    );
  });

  it("fulfills the exact pending pdf bundle named by the line item", async () => {
    // Two pending bundles for the same user: the invoice's custom field must
    // pick bundle 1 even though bundle 2 is newer.
    await dbStore.pdfBundles.putPending({
      bundleId: BUNDLE_1,
      clerkUserId: "user_recipient",
      articleIds: ["article-a", "article-b"],
      recommId: "rec-1",
      createdAt: "2026-07-06T00:00:00.000Z",
    });
    await dbStore.pdfBundles.putPending({
      bundleId: BUNDLE_2,
      clerkUserId: "user_recipient",
      articleIds: ["article-c"],
      recommId: null,
      createdAt: "2026-07-06T01:00:00.000Z",
    });
    mockGetInvoiceEmbedded(1045, {
      id: "inv_pdf",
      account: { id: "acc_123" },
      lineItems: [
        {
          itemCode: "pdf-article-bundle",
          customFields: [{ name: "pdf_bundle_id", value: BUNDLE_1 }],
        },
      ],
      hasMoreLineItems: false,
    });

    const result = await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1045,
    });

    expect(result).toEqual({ status: "ok" });
    const bundle = await dbStore.pdfBundles.get(BUNDLE_1);
    expect(bundle).toMatchObject({
      bundleId: BUNDLE_1,
      clerkUserId: "user_recipient",
      articleIds: ["article-a", "article-b"],
      recommId: "rec-1",
      invoiceId: "inv_pdf",
    });
    expect(typeof bundle?.purchasedAt).toBe("string");
    await expect(dbStore.pdfBundles.get(BUNDLE_2)).resolves.toBeNull();
  });

  it("does not fulfill a pdf bundle owned by a different user", async () => {
    await dbStore.pdfBundles.putPending({
      bundleId: BUNDLE_1,
      clerkUserId: "user_other",
      articleIds: ["article-a"],
      recommId: null,
      createdAt: "2026-07-06T00:00:00.000Z",
    });
    mockGetInvoiceEmbedded(1045, {
      id: "inv_pdf",
      account: { id: "acc_123" },
      lineItems: [
        {
          itemCode: "pdf-article-bundle",
          customFields: [{ name: "pdf_bundle_id", value: BUNDLE_1 }],
        },
      ],
      hasMoreLineItems: false,
    });

    const result = await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1045,
    });

    expect(result).toEqual({ status: "ok" });
    await expect(dbStore.pdfBundles.get(BUNDLE_1)).resolves.toBeNull();
  });

  it("skips a pdf bundle line item without the bundle id custom field", async () => {
    await dbStore.pdfBundles.putPending({
      bundleId: BUNDLE_1,
      clerkUserId: "user_recipient",
      articleIds: ["article-a"],
      recommId: null,
      createdAt: "2026-07-06T00:00:00.000Z",
    });
    mockGetInvoiceEmbedded(1045, {
      id: "inv_pdf",
      account: { id: "acc_123" },
      lineItems: [{ itemCode: "pdf-article-bundle" }],
      hasMoreLineItems: false,
    });

    const result = await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1045,
    });

    expect(result).toEqual({ status: "ignored" });
    await expect(dbStore.pdfBundles.get(BUNDLE_1)).resolves.toBeNull();
  });

  it("leaves an already fulfilled pdf bundle invoice untouched", async () => {
    await dbStore.pdfBundles.finalize({
      bundleId: BUNDLE_1,
      clerkUserId: "user_recipient",
      articleIds: ["article-a"],
      recommId: null,
      invoiceId: "inv_pdf",
      purchasedAt: "2026-07-06T00:05:00.000Z",
    });
    mockGetInvoiceEmbedded(1045, {
      id: "inv_pdf",
      account: { id: "acc_123" },
      lineItems: [
        {
          itemCode: "pdf-article-bundle",
          customFields: [{ name: "pdf_bundle_id", value: BUNDLE_1 }],
        },
      ],
      hasMoreLineItems: false,
    });

    const result = await handleRecurlyWebhook({
      object_type: "charge_invoice",
      event_type: "paid",
      invoice_number: 1045,
    });

    expect(result).toEqual({ status: "ok" });
    await expect(dbStore.pdfBundles.get(BUNDLE_1)).resolves.toEqual({
      bundleId: BUNDLE_1,
      clerkUserId: "user_recipient",
      articleIds: ["article-a"],
      recommId: null,
      invoiceId: "inv_pdf",
      purchasedAt: "2026-07-06T00:05:00.000Z",
    });
  });

  it("writes the lease for dunning events", async () => {
    mockGetInvoiceEmbedded(1000, {
      account: { id: "acc_123" },
      lineItems: [],
      hasMoreLineItems: false,
    });

    const result = await handleRecurlyWebhook({
      object_type: "dunning_event",
      event_type: "created",
      invoice_number: 1000,
    });

    expect(result).toEqual({ status: "ok" });
    expect(mockWriteLease).toHaveBeenCalledWith("user_recipient");
  });

  it("returns unresolvable when the Clerk user cannot be mapped", async () => {
    mockResolveClerkUserId.mockResolvedValue(null);
    mockGetSubscription.mockResolvedValue({
      account: { id: "acc_123" },
      plan: { code: "nr-monthly" },
    });

    const result = await handleRecurlyWebhook({
      object_type: "subscription",
      event_type: "updated",
      uuid: "sub-uuid",
    });

    expect(result).toEqual({ status: "unresolvable" });
    expect(mockWriteLease).not.toHaveBeenCalled();
  });
});
