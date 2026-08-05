import { beforeEach, describe, expect, it, vi } from "vitest";

const mockClerkClient = vi.hoisted(() => vi.fn());
const mockResolveWelcomeEmailKind = vi.hoisted(() => vi.fn());
const mockCreateWelcomeSignInUrl = vi.hoisted(() => vi.fn());
const mockSendGiftDeliveryEmail = vi.hoisted(() => vi.fn());
const mockSendCheckoutPasswordSetupEmail = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: mockClerkClient,
}));

vi.mock("@/lib/welcome/eligibility", () => ({
  resolveWelcomeEmailKind: mockResolveWelcomeEmailKind,
}));

vi.mock("@/lib/welcome/sign-in-token", () => ({
  createWelcomeSignInUrl: mockCreateWelcomeSignInUrl,
}));

vi.mock("@/lib/email", () => ({
  sendGiftDeliveryEmail: mockSendGiftDeliveryEmail,
  sendCheckoutPasswordSetupEmail: mockSendCheckoutPasswordSetupEmail,
}));

import { resendWelcomeEmail } from "@/lib/welcome/resend";

beforeEach(() => {
  vi.clearAllMocks();
  mockCreateWelcomeSignInUrl.mockResolvedValue(
    "https://example.com/welcome?__clerk_ticket=fresh",
  );
});

describe("resendWelcomeEmail", () => {
  it("returns success without sending when the email is unknown", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUserList: vi.fn().mockResolvedValue({ data: [] }),
      },
    });

    const result = await resendWelcomeEmail({
      email: "unknown@example.com",
    });

    expect(result).toEqual({ ok: true });
    expect(mockSendGiftDeliveryEmail).not.toHaveBeenCalled();
    expect(mockSendCheckoutPasswordSetupEmail).not.toHaveBeenCalled();
  });

  it("sends a fresh gift delivery email for eligible gift recipients", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUserList: vi
          .fn()
          .mockResolvedValue({ data: [{ id: "user_recipient" }] }),
      },
    });
    mockResolveWelcomeEmailKind.mockResolvedValue("gift");

    const result = await resendWelcomeEmail({
      email: "recipient@example.com",
    });

    expect(result).toEqual({ ok: true });
    expect(mockSendGiftDeliveryEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        recipientEmail: "recipient@example.com",
        recipientClerkUserId: "user_recipient",
        welcomeUrl: "https://example.com/welcome?__clerk_ticket=fresh",
      }),
    );
  });

  it("sends a fresh password-setup email for eligible guest subscribers", async () => {
    mockClerkClient.mockResolvedValue({
      users: {
        getUserList: vi
          .fn()
          .mockResolvedValue({ data: [{ id: "user_guest" }] }),
      },
    });
    mockResolveWelcomeEmailKind.mockResolvedValue("password_setup");

    const result = await resendWelcomeEmail({
      email: "guest@example.com",
    });

    expect(result).toEqual({ ok: true });
    expect(mockSendCheckoutPasswordSetupEmail).toHaveBeenCalledWith(
      "guest@example.com",
      "https://example.com/welcome?__clerk_ticket=fresh",
      expect.objectContaining({
        clerkUserId: "user_guest",
      }),
    );
  });
});
