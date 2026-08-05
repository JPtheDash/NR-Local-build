import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type * as UpdateSubscriptionPaymentModule from "@/lib/billing/update-subscription-payment";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockUpdateSubscriptionPayment = vi.hoisted(() => vi.fn());
vi.mock("@/lib/billing/update-subscription-payment", async (importOriginal) => {
  const actual = await importOriginal<typeof UpdateSubscriptionPaymentModule>();
  return {
    ...actual,
    updateSubscriptionPayment: mockUpdateSubscriptionPayment,
  };
});

import { POST } from "./route";

function jsonRequest(body: unknown) {
  return new NextRequest(
    "http://localhost/api/me/subscription/sub_1/billing-info",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}

function routeContext(subscriptionId: string) {
  return {
    params: Promise.resolve({ subscriptionId }),
  } as RouteContext<"/api/me/subscription/[subscriptionId]/billing-info">;
}

describe("POST /api/me/subscription/[subscriptionId]/billing-info", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockUpdateSubscriptionPayment.mockResolvedValue({
      ok: true,
      response: {
        paymentMethod: {
          billingInfoId: "bi_1",
          type: "card",
          brand: "visa",
          last4: "4242",
          isDefault: true,
        },
      },
    });
  });

  it("rejects invalid bodies", async () => {
    const response = await POST(jsonRequest({}), routeContext("sub_1"));

    expect(response.status).toBe(400);
    expect(mockUpdateSubscriptionPayment).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await POST(
      jsonRequest({
        payment: { type: "stored", billingInfoId: "bi_1" },
        idempotencyKey: "idk_1",
      }),
      routeContext("sub_1"),
    );

    expect(response.status).toBe(401);
    expect(mockUpdateSubscriptionPayment).not.toHaveBeenCalled();
  });

  it("updates the requested subscription billing info", async () => {
    const response = await POST(
      jsonRequest({
        payment: { type: "stored", billingInfoId: "bi_1" },
        idempotencyKey: "idk_1",
      }),
      routeContext("sub_1"),
    );

    expect(response.status).toBe(200);
    expect(mockUpdateSubscriptionPayment).toHaveBeenCalledWith(
      "user_1",
      "sub_1",
      {
        payment: { type: "stored", billingInfoId: "bi_1" },
        idempotencyKey: "idk_1",
      },
    );
    expect(await response.json()).toEqual({
      paymentMethod: {
        billingInfoId: "bi_1",
        type: "card",
        brand: "visa",
        last4: "4242",
        isDefault: true,
      },
    });
  });
});
