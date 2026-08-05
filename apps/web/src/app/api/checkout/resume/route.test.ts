import { beforeEach, describe, expect, it, vi } from "vitest";

import { DELETE, POST } from "./route";

const mockAuth = vi.hoisted(() => vi.fn());
const mockResumeCheckoutSession = vi.hoisted(() => vi.fn());
const mockClearCheckoutResume = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

vi.mock("@/lib/checkout/resume-session", () => ({
  resumeCheckoutSession: mockResumeCheckoutSession,
}));

vi.mock("@/lib/checkout/resume", () => ({
  clearCheckoutResume: mockClearCheckoutResume,
}));

beforeEach(() => {
  mockAuth.mockReset();
  mockResumeCheckoutSession.mockReset();
  mockClearCheckoutResume.mockReset();
  mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_123" });
});

describe("POST /api/checkout/resume", () => {
  it("returns 401 when the user is not authenticated", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await POST();

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("returns 404 when the resume record is missing or expired", async () => {
    mockResumeCheckoutSession.mockResolvedValue({
      ok: false,
      code: "NOT_FOUND",
      message: "Plan, product, or item not found.",
    });

    const response = await POST();

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: {
        code: "NOT_FOUND",
        message: "Plan, product, or item not found.",
      },
    });
  });

  it("returns the pricing response on success", async () => {
    mockResumeCheckoutSession.mockResolvedValue({
      ok: true,
      pricing: {
        lineItems: [
          { description: "NR Digital Subscription", amountCents: 899 },
        ],
        subtotalCents: 899,
        taxCents: 0,
        totalCents: 899,
        currency: "USD",
      },
      claims: {},
    });

    const response = await POST();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      lineItems: [{ description: "NR Digital Subscription", amountCents: 899 }],
      subtotalCents: 899,
      taxCents: 0,
      totalCents: 899,
      currency: "USD",
    });
    expect(mockResumeCheckoutSession).toHaveBeenCalledWith("user_123");
  });
});

describe("DELETE /api/checkout/resume", () => {
  it("returns 401 when the user is not authenticated", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await DELETE();

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it("clears the resume record and returns ok", async () => {
    const response = await DELETE();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(mockClearCheckoutResume).toHaveBeenCalledWith("user_123");
  });
});
