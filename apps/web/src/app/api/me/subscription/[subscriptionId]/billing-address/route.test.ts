import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type * as UpdateBillingAddressModule from "@/lib/billing/update-billing-address";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockUpdateBillingAddress = vi.hoisted(() => vi.fn());
vi.mock("@/lib/billing/update-billing-address", async (importOriginal) => {
  const actual = await importOriginal<typeof UpdateBillingAddressModule>();
  return {
    ...actual,
    updateBillingAddress: mockUpdateBillingAddress,
  };
});

import { PATCH } from "./route";

function jsonRequest(body: unknown) {
  return new NextRequest(
    "http://localhost/api/me/subscription/sub_1/billing-address",
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}

function routeContext(subscriptionId: string) {
  return {
    params: Promise.resolve({ subscriptionId }),
  } as RouteContext<"/api/me/subscription/[subscriptionId]/billing-address">;
}

const validBody = {
  address: {
    firstName: "Jane",
    lastName: "Doe",
    addressLine1: "One World Trade Center",
    city: "New York",
    state: "NY",
    postalCode: "10007",
    country: "US",
  },
  idempotencyKey: "idk_1",
};

describe("PATCH /api/me/subscription/[subscriptionId]/billing-address", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockUpdateBillingAddress.mockResolvedValue({
      ok: true,
      response: {
        billingAddress: {
          street1: "One World Trade Center",
          city: "New York",
          region: "NY",
          postalCode: "10007",
          country: "United States",
          lines: [
            "One World Trade Center",
            "New York, NY, 10007",
            "United States",
          ],
        },
      },
    });
  });

  it("rejects invalid bodies", async () => {
    const response = await PATCH(jsonRequest({}), routeContext("sub_1"));

    expect(response.status).toBe(400);
    expect(mockUpdateBillingAddress).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await PATCH(jsonRequest(validBody), routeContext("sub_1"));

    expect(response.status).toBe(401);
    expect(mockUpdateBillingAddress).not.toHaveBeenCalled();
  });

  it("updates the requested subscription billing address", async () => {
    const response = await PATCH(jsonRequest(validBody), routeContext("sub_1"));

    expect(response.status).toBe(200);
    expect(mockUpdateBillingAddress).toHaveBeenCalledWith("user_1", "sub_1", {
      address: {
        firstName: "Jane",
        lastName: "Doe",
        addressLine1: "One World Trade Center",
        city: "New York",
        state: "NY",
        postalCode: "10007",
        country: "US",
      },
      idempotencyKey: "idk_1",
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
