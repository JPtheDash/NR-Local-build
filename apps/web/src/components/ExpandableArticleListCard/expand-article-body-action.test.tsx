import { describe, expect, it, vi, beforeEach } from "vitest";
import { isValidElement } from "react";

const mockAuth = vi.hoisted(() => vi.fn());
const mockGetArticleExpandedBody = vi.hoisted(() => vi.fn());
const mockGetEntitlements = vi.hoisted(() => vi.fn());

vi.mock("@clerk/nextjs/server", () => ({
  auth: mockAuth,
}));

vi.mock("@/sanity/get-article-expanded-body", () => ({
  getArticleExpandedBody: mockGetArticleExpandedBody,
}));

vi.mock("@/lib/entitlements", () => ({
  parseEntitlementSessionClaims: (claims: unknown) =>
    (claims as Record<string, unknown> | null) ?? {},
  getEntitlements: mockGetEntitlements,
  normalizeEntitlementCodeSet: (
    ents: Record<string, { status: string; exp: number }> | undefined,
    now: number,
  ) => {
    const codes = Object.entries(ents ?? {})
      .filter(([, ent]) => ent.status === "granted" && ent.exp > now)
      .map(([code]) => code.toLowerCase())
      .toSorted((a, b) => a.localeCompare(b));
    return codes.length === 0 ? "none" : codes.join("-");
  },
  hasGrantedEntitlementCode: (codeSet: string | undefined, code: string) =>
    (codeSet?.split("-") ?? []).includes(code),
}));

import { expandArticleBodyAction } from "./expand-article-body-action";
import { ExpandedArticleBody } from "./ExpandedArticleBody";

const futureExp = Math.floor(Date.now() / 1000) + 3600;

const gatedArticle = {
  _id: "article-1",
  articleType: "article",
  slug: "story-1",
  section: { slug: "the-corner" },
  podcastSeries: null,
  accessLevel: {
    title: "NR Plus",
    entitlementCode: "dca",
    subscriptionLandingPageUrl: null,
  },
  bodyCopy: [{ _type: "block", _key: "p1", style: "normal", children: [] }],
};

const ungatedArticle = { ...gatedArticle, accessLevel: null };

function lockedPropOf(result: unknown): boolean {
  if (!isValidElement<{ locked: boolean }>(result)) {
    throw new Error("expected a React element");
  }
  expect(result.type).toBe(ExpandedArticleBody);
  return result.props.locked;
}

beforeEach(() => {
  mockAuth.mockReset();
  mockGetArticleExpandedBody.mockReset();
  mockGetEntitlements.mockReset();
  mockAuth.mockResolvedValue({
    isAuthenticated: false,
    userId: null,
    sessionClaims: null,
  });
});

describe("expandArticleBodyAction", () => {
  it("rejects an invalid article id before fetching", async () => {
    await expect(expandArticleBodyAction("")).rejects.toThrow();
    expect(mockGetArticleExpandedBody).not.toHaveBeenCalled();
  });

  it("returns null for an unknown article", async () => {
    mockGetArticleExpandedBody.mockResolvedValue(null);
    await expect(expandArticleBodyAction("missing")).resolves.toBeNull();
  });

  it("returns null for an article without a body", async () => {
    mockGetArticleExpandedBody.mockResolvedValue({
      ...ungatedArticle,
      bodyCopy: null,
    });
    await expect(expandArticleBodyAction("article-1")).resolves.toBeNull();
  });

  it("serves an ungated article without resolving viewer entitlements", async () => {
    mockGetArticleExpandedBody.mockResolvedValue(ungatedArticle);
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user-1",
      sessionClaims: {},
    });

    const result = await expandArticleBodyAction("article-1");
    expect(lockedPropOf(result)).toBe(false);
    expect(mockAuth).not.toHaveBeenCalled();
    expect(mockGetEntitlements).not.toHaveBeenCalled();
  });

  it("locks a gated article for anonymous visitors", async () => {
    mockGetArticleExpandedBody.mockResolvedValue(gatedArticle);

    const result = await expandArticleBodyAction("article-1");
    expect(lockedPropOf(result)).toBe(true);
    expect(mockGetEntitlements).not.toHaveBeenCalled();
  });

  it("unlocks a gated article for a viewer holding the entitlement", async () => {
    mockGetArticleExpandedBody.mockResolvedValue(gatedArticle);
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user-1",
      sessionClaims: {},
    });
    mockGetEntitlements.mockResolvedValue({
      ents: { dca: { status: "granted", exp: futureExp } },
      healed: false,
    });

    const result = await expandArticleBodyAction("article-1");
    expect(lockedPropOf(result)).toBe(false);
  });

  it("keeps a gated article locked for a signed-in viewer without the entitlement", async () => {
    mockGetArticleExpandedBody.mockResolvedValue(gatedArticle);
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "user-1",
      sessionClaims: {},
    });
    mockGetEntitlements.mockResolvedValue({ ents: {}, healed: false });

    const result = await expandArticleBodyAction("article-1");
    expect(lockedPropOf(result)).toBe(true);
  });
});
