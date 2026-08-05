import { beforeEach, describe, expect, it, vi } from "vitest";

const mockGetUser = vi.hoisted(() => vi.fn());
const mockCountForUserMonth = vi.hoisted(() => vi.fn());
const mockInsert = vi.hoisted(() => vi.fn());
const mockSendGiftArticleEmail = vi.hoisted(() => vi.fn());
const mockGetEntitlement = vi.hoisted(() => vi.fn());
const mockHasActiveEntitlement = vi.hoisted(() => vi.fn());
const mockMintBypassKey = vi.hoisted(() => vi.fn());

vi.mock("@/env", () => ({
  env: {
    DATABASE_URL: "postgres://test",
    PAYWALL_BYPASS_SECRET: "sanity-unit-test-passphrase",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  },
}));

vi.mock("@clerk/nextjs/server", () => ({
  clerkClient: () =>
    Promise.resolve({
      users: { getUser: mockGetUser },
    }),
}));

vi.mock("@/lib/db/store", () => ({
  dbStore: {
    articleGifts: {
      countForUserMonth: mockCountForUserMonth,
      insert: mockInsert,
    },
  },
}));

vi.mock("@/lib/email", () => ({
  sendGiftArticleEmail: mockSendGiftArticleEmail,
}));

vi.mock("@/lib/paywall-bypass", () => ({
  mintBypassKey: mockMintBypassKey,
}));

vi.mock("@/lib/entitlements", async (importOriginal) => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
  const actual = (await importOriginal()) as Record<string, unknown>;
  return {
    ...actual,
    getEntitlement: mockGetEntitlement,
    hasActiveEntitlement: mockHasActiveEntitlement,
  };
});

vi.mock("@/lib/app-url", () => ({
  getAppUrl: () => "https://example.com",
}));

import {
  ARTICLE_GIFT_MONTHLY_QUOTA,
  giftArticle,
} from "@/lib/gifts/gift-article";

const baseRequest = {
  email: "friend@example.com",
  articleId: "article_1",
  articlePath: "/foreign-affairs/example-slug",
  title: "Example Title",
};

beforeEach(() => {
  mockGetUser.mockReset();
  mockCountForUserMonth.mockReset();
  mockInsert.mockReset();
  mockSendGiftArticleEmail.mockReset();
  mockGetEntitlement.mockReset();
  mockHasActiveEntitlement.mockReset();
  mockMintBypassKey.mockReset();

  mockHasActiveEntitlement.mockReturnValue(true);
  mockCountForUserMonth.mockResolvedValue(0);
  mockInsert.mockResolvedValue(42);
  mockMintBypassKey.mockReturnValue("minted-bypass-key");
  mockSendGiftArticleEmail.mockResolvedValue(undefined);
  mockGetUser.mockResolvedValue({
    fullName: "Bruce Stahl",
    firstName: "Bruce",
    lastName: "Stahl",
    primaryEmailAddress: { emailAddress: "bruce@example.com" },
  });
});

describe("giftArticle", () => {
  it("rejects non-subscribers", async () => {
    mockHasActiveEntitlement.mockReturnValue(false);
    mockGetEntitlement.mockResolvedValue({ ent: null, healed: false });

    const result = await giftArticle(baseRequest, "user_1", {});

    expect(result).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
    });
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("rejects when the monthly gift quota is exhausted", async () => {
    mockCountForUserMonth.mockResolvedValue(ARTICLE_GIFT_MONTHLY_QUOTA);

    const result = await giftArticle(baseRequest, "user_1", {
      ents: {
        dca: { status: "granted", exp: 9_999_999_999 },
      },
    });

    expect(result).toMatchObject({
      ok: false,
      code: "RATE_LIMITED",
      details: { limit: 5, remaining: 0 },
    });
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("records the gift, emails the recipient, and returns remaining quota", async () => {
    mockCountForUserMonth.mockResolvedValue(2);

    const result = await giftArticle(baseRequest, "user_1", {
      ents: {
        dca: { status: "granted", exp: 9_999_999_999 },
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.response.id).toBe(42);
    expect(result.response.recipientEmail).toBe("friend@example.com");
    expect(result.response.remaining).toBe(2);
    expect(result.response.articleUrl).toBe(
      "https://example.com/foreign-affairs/example-slug?bypass_key=minted-bypass-key",
    );
    expect(mockMintBypassKey).toHaveBeenCalledWith("article_1");

    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        clerkUserId: "user_1",
        recipientEmail: "friend@example.com",
        articleId: "article_1",
        articleSlug: "/foreign-affairs/example-slug",
      }),
    );
    expect(mockSendGiftArticleEmail).toHaveBeenCalledWith({
      recipientEmail: "friend@example.com",
      customerId: "guest:friend@example.com",
      gifterName: "Bruce Stahl",
      articleUrl: result.response.articleUrl,
      articleTitle: "Example Title",
      deduplicateId: "42:gift_article",
    });
  });

  it("rejects an article path that points off-site", async () => {
    mockCountForUserMonth.mockResolvedValue(2);

    const result = await giftArticle(
      { ...baseRequest, articlePath: "https://evil.example/phish" },
      "user_1",
      {
        ents: {
          dca: { status: "granted", exp: 9_999_999_999 },
        },
      },
    );

    expect(result).toMatchObject({ ok: false, code: "VALIDATION_ERROR" });
    expect(mockInsert).not.toHaveBeenCalled();
  });
});
