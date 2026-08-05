import { beforeEach, describe, expect, it, vi } from "vitest";

import * as transactional from "@/lib/customerio/transactional-messages";
import * as email from "@/lib/email";
import { inviteFriends } from "@/lib/friends/invite";

const mockGetUser = vi.hoisted(() => vi.fn());
const mockFetch = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: vi.fn().mockResolvedValue({
    users: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/sanity/token", () => ({
  getToken: () => "token",
}));

vi.mock("@/sanity/client", () => ({
  client: {
    withConfig: () => ({
      fetch: mockFetch,
    }),
  },
}));

const daisyChainId = "daisy-chain-1";

beforeEach(() => {
  mockGetUser.mockReset();
  mockFetch.mockReset();
  vi.restoreAllMocks();
  mockFetch.mockResolvedValue({
    shareFreeAccessTitle: "3 Months Free",
    shareFreeAccessEmailTitle: "Get 3 months free access to National Review",
    returnPageSlug: "friend-share",
  });
});

describe("inviteFriends", () => {
  it("returns 503 when friend invite email is not configured", async () => {
    vi.spyOn(transactional, "isTransactionalEmailConfigured").mockReturnValue(
      false,
    );

    const result = await inviteFriends(
      { emails: ["friend@example.com"], daisyChainId },
      "user_123",
    );

    expect(result).toEqual({
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Invites are not available right now. Please try again later.",
      httpStatus: 503,
    });
  });

  it("returns 422 when the inviter has no email address", async () => {
    vi.spyOn(transactional, "isTransactionalEmailConfigured").mockReturnValue(
      true,
    );
    mockGetUser.mockResolvedValue({
      firstName: "Pat",
      lastName: "Reader",
      primaryEmailAddress: null,
    });

    const result = await inviteFriends(
      { emails: ["friend@example.com"], daisyChainId },
      "user_123",
    );

    expect(result).toEqual({
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Your account must have an email address to send invites.",
      httpStatus: 422,
    });
  });

  it("dedupes emails and sends one invite per unique address", async () => {
    vi.spyOn(transactional, "isTransactionalEmailConfigured").mockReturnValue(
      true,
    );
    mockGetUser.mockResolvedValue({
      firstName: "Pat",
      lastName: "Reader",
      primaryEmailAddress: { emailAddress: "pat@example.com" },
    });
    const sendFriendInviteEmail = vi
      .spyOn(email, "sendFriendInviteEmail")
      .mockResolvedValue(undefined);

    const result = await inviteFriends(
      {
        emails: [
          "friend@example.com",
          "friend@example.com",
          "other@example.com",
        ],
        daisyChainId,
      },
      "user_123",
    );

    expect(result).toEqual({
      ok: true,
      response: {
        sentCount: 2,
        emails: ["friend@example.com", "other@example.com"],
      },
    });
    expect(mockFetch).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ id: daisyChainId }),
    );
    expect(sendFriendInviteEmail).toHaveBeenCalledTimes(2);
    expect(sendFriendInviteEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        recipientEmail: "friend@example.com",
        inviterEmail: "pat@example.com",
        inviterName: "Pat Reader",
        inviteUrl: "https://example.com/subscribe/friend-share",
        offerTitle: "3 Months Free",
        offerDescription: "Get 3 months free access to National Review",
      }),
    );
  });

  it("scopes the invite url to the configured return landing page", async () => {
    vi.spyOn(transactional, "isTransactionalEmailConfigured").mockReturnValue(
      true,
    );
    mockGetUser.mockResolvedValue({
      firstName: "Pat",
      lastName: "Reader",
      primaryEmailAddress: { emailAddress: "pat@example.com" },
    });
    mockFetch.mockResolvedValue({
      shareFreeAccessTitle: "3 Months Free",
      shareFreeAccessEmailTitle: "Get 3 months free access to National Review",
      returnPageSlug: "friend-share",
    });
    const sendFriendInviteEmail = vi
      .spyOn(email, "sendFriendInviteEmail")
      .mockResolvedValue(undefined);

    await inviteFriends(
      { emails: ["friend@example.com"], daisyChainId },
      "user_123",
    );

    expect(sendFriendInviteEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        inviteUrl: "https://example.com/subscribe/friend-share",
      }),
    );
  });

  it("returns 503 when the share free access offer is not configured", async () => {
    vi.spyOn(transactional, "isTransactionalEmailConfigured").mockReturnValue(
      true,
    );
    mockFetch.mockResolvedValue(null);

    const result = await inviteFriends(
      { emails: ["friend@example.com"], daisyChainId },
      "user_123",
    );

    expect(result).toEqual({
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Invites are not available right now. Please try again later.",
      httpStatus: 503,
    });
    expect(mockGetUser).not.toHaveBeenCalled();
  });

  it("returns 503 when the return landing page is not configured", async () => {
    vi.spyOn(transactional, "isTransactionalEmailConfigured").mockReturnValue(
      true,
    );
    mockFetch.mockResolvedValue({
      shareFreeAccessTitle: "3 Months Free",
      shareFreeAccessEmailTitle: "Get 3 months free access to National Review",
      returnPageSlug: null,
    });

    const result = await inviteFriends(
      { emails: ["friend@example.com"], daisyChainId },
      "user_123",
    );

    expect(result).toEqual({
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Invites are not available right now. Please try again later.",
      httpStatus: 503,
    });
  });
});
