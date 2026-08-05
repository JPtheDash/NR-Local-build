import { beforeEach, describe, expect, it, vi } from "vitest";

const mockEnv = vi.hoisted<{
  PAYWALL_BYPASS_SECRET: string | undefined;
  PAYWALL_BYPASS_LEGACY_SECRET: string | undefined;
}>(() => ({
  PAYWALL_BYPASS_SECRET: "sanity-unit-test-passphrase",
  PAYWALL_BYPASS_LEGACY_SECRET: "legacy-unit-test-passphrase",
}));

vi.mock("@/env", () => ({ env: mockEnv }));

import {
  decodeBypassKey,
  hasValidBypass,
  mintBypassKey,
} from "@/lib/paywall-bypass";

// All fixtures are minted with the dummy passphrases above — never a real
// production secret. Format mirrors the old WordPress theme's output exactly.

const LEGACY_TEST_SECRET = "legacy-unit-test-passphrase";

// Modern format (random IV, double-base64 ciphertext), plaintext "1995874",
// encrypted with the legacy passphrase.
const MODERN_BYPASS_PARAM =
  "QVFJREJBVUdCd2dKQ2dzTURRNFBFQT09OjpNVEZSYlRJMWIwOWlkakpSTkhKSUwwYzRWalZ5WnowOQ==";

// The same modern fixture as it appears url-encoded inside a shared link.
const URL_ENCODED_MODERN_BYPASS_PARAM =
  "QVFJREJBVUdCd2dKQ2dzTURRNFBFQT09OjpNVEZSYlRJMWIwOWlkakpSTkhKSUwwYzRWalZ5WnowOQ%3D%3D";

// Legacy pre-2022-08-10 format (zero IV, single base64), plaintext "1995874",
// encrypted with the legacy passphrase.
const ZERO_IV_BYPASS_PARAM = "z7XzcRp5e04C+4Z9PKl7zw==";

// The zero-IV fixture with its final ciphertext byte flipped.
const TAMPERED_BYPASS_PARAM = "z7XzcRp5e04C+4Z9PKl7zA==";

const GUID_ARTICLE_ID = "0f5d1c2e-7a4b-4e3d-9c8f-2b6a1d4e5f60";

// Modern format, plaintext GUID_ARTICLE_ID, encrypted with the NEW passphrase.
const SANITY_BYPASS_PARAM =
  "OE9EUXdMQ2drSUJ3WUZCQU1DQVFBQT09OjpSVEZrTTAxSE1uVTVZak13UTNjd1QxVnBXRmhUU0RScGJrTXhVME0xYlVoM1duVXlXVUpsTWtkdk5rWmpkVnA1YUVSaFFYUjJjblZDUW1vd01WUlZkdz09";

// Modern format, plaintext GUID_ARTICLE_ID, but encrypted with the LEGACY
// passphrase — must never unlock a Sanity-created article.
const CROSS_ERA_BYPASS_PARAM =
  "QUJFaU0wUlZabmVJbWFxN3pOM3Uvdz09OjpibU5NUkhka1owbFlNRlZZYVdvelNUbE9PR28yVW1WeFdTOVZVaXN6TDNad00weEZiMlZLTmtKM01VWnJNaXR4T1dKaVZqSmtkMmhOVm5NdkwwRnRLdz09";

describe("decodeBypassKey", () => {
  it("decodes a modern token to its post id", () => {
    expect(decodeBypassKey(MODERN_BYPASS_PARAM, LEGACY_TEST_SECRET)).toBe(
      "1995874",
    );
  });

  it("decodes a url-encoded modern token", () => {
    expect(
      decodeBypassKey(URL_ENCODED_MODERN_BYPASS_PARAM, LEGACY_TEST_SECRET),
    ).toBe("1995874");
  });

  it("decodes a legacy zero-IV token to its post id", () => {
    expect(decodeBypassKey(ZERO_IV_BYPASS_PARAM, LEGACY_TEST_SECRET)).toBe(
      "1995874",
    );
  });

  it("decodes a modern token carrying a guid-style article id", () => {
    expect(
      decodeBypassKey(SANITY_BYPASS_PARAM, "sanity-unit-test-passphrase"),
    ).toBe(GUID_ARTICLE_ID);
  });

  it("returns null when decrypted with the wrong passphrase", () => {
    expect(
      decodeBypassKey(ZERO_IV_BYPASS_PARAM, "sanity-unit-test-passphrase"),
    ).toBeNull();
  });

  it("returns null for a malformed token", () => {
    expect(decodeBypassKey("not-a-real-token", LEGACY_TEST_SECRET)).toBeNull();
  });

  it("returns null for a tampered token", () => {
    expect(
      decodeBypassKey(TAMPERED_BYPASS_PARAM, LEGACY_TEST_SECRET),
    ).toBeNull();
  });

  it("returns null for a missing token", () => {
    expect(decodeBypassKey(null, LEGACY_TEST_SECRET)).toBeNull();
    expect(decodeBypassKey(undefined, LEGACY_TEST_SECRET)).toBeNull();
    expect(decodeBypassKey("", LEGACY_TEST_SECRET)).toBeNull();
  });

  it("returns null for an empty passphrase", () => {
    expect(decodeBypassKey(MODERN_BYPASS_PARAM, "")).toBeNull();
  });
});

describe("mintBypassKey", () => {
  beforeEach(() => {
    mockEnv.PAYWALL_BYPASS_SECRET = "sanity-unit-test-passphrase";
  });

  it("mints a token that decodes back to the article id", () => {
    expect(
      decodeBypassKey(mintBypassKey("1995874"), "sanity-unit-test-passphrase"),
    ).toBe("1995874");
  });

  it("mints a token that passes hasValidBypass for its article", () => {
    expect(
      hasValidBypass(mintBypassKey(GUID_ARTICLE_ID), {
        articleId: GUID_ARTICLE_ID,
      }),
    ).toBe(true);
  });

  it("never decodes a minted token to its article id under the legacy secret", () => {
    // Wrong-key CBC decryption occasionally yields garbage with coincidentally
    // valid padding instead of null, so assert on the id, not on null.
    expect(
      decodeBypassKey(mintBypassKey("1995874"), LEGACY_TEST_SECRET),
    ).not.toBe("1995874");
  });

  it("mints a token that cannot unlock via the legacy post id path", () => {
    expect(
      hasValidBypass(mintBypassKey("1995874"), {
        articleId: GUID_ARTICLE_ID,
        legacyPostId: "1995874",
      }),
    ).toBe(false);
  });

  it("throws when the secret is not configured", () => {
    mockEnv.PAYWALL_BYPASS_SECRET = undefined;
    expect(() => mintBypassKey("1995874")).toThrow(
      "PAYWALL_BYPASS_SECRET is not configured",
    );
  });
});

describe("hasValidBypass", () => {
  beforeEach(() => {
    mockEnv.PAYWALL_BYPASS_SECRET = "sanity-unit-test-passphrase";
    mockEnv.PAYWALL_BYPASS_LEGACY_SECRET = "legacy-unit-test-passphrase";
  });

  it("accepts a new-secret token that matches the article's sanity id", () => {
    expect(
      hasValidBypass(SANITY_BYPASS_PARAM, { articleId: GUID_ARTICLE_ID }),
    ).toBe(true);
  });

  it("rejects a new-secret token presented for a different article", () => {
    expect(
      hasValidBypass(SANITY_BYPASS_PARAM, { articleId: "another-article-id" }),
    ).toBe(false);
  });

  it("accepts a legacy-secret token matching the article's legacy post id", () => {
    expect(
      hasValidBypass(MODERN_BYPASS_PARAM, {
        articleId: GUID_ARTICLE_ID,
        legacyPostId: "1995874",
      }),
    ).toBe(true);
  });

  it("rejects a legacy-secret token when the legacy post id differs", () => {
    expect(
      hasValidBypass(MODERN_BYPASS_PARAM, {
        articleId: GUID_ARTICLE_ID,
        legacyPostId: "1234567",
      }),
    ).toBe(false);
  });

  it("rejects a legacy-secret token for an article without a legacy post id", () => {
    expect(
      hasValidBypass(MODERN_BYPASS_PARAM, { articleId: GUID_ARTICLE_ID }),
    ).toBe(false);
  });

  it("rejects a legacy-secret token even when its plaintext is the sanity id", () => {
    expect(
      hasValidBypass(CROSS_ERA_BYPASS_PARAM, { articleId: GUID_ARTICLE_ID }),
    ).toBe(false);
  });

  it("rejects a legacy-secret token against legacyPostId under the new secret", () => {
    expect(
      hasValidBypass(ZERO_IV_BYPASS_PARAM, {
        articleId: "1995874",
      }),
    ).toBe(false);
  });

  it("still accepts legacy tokens when the new secret is unset", () => {
    mockEnv.PAYWALL_BYPASS_SECRET = undefined;
    expect(
      hasValidBypass(ZERO_IV_BYPASS_PARAM, {
        articleId: GUID_ARTICLE_ID,
        legacyPostId: "1995874",
      }),
    ).toBe(true);
  });

  it("still accepts new-secret tokens when the legacy secret is unset", () => {
    mockEnv.PAYWALL_BYPASS_LEGACY_SECRET = undefined;
    expect(
      hasValidBypass(SANITY_BYPASS_PARAM, { articleId: GUID_ARTICLE_ID }),
    ).toBe(true);
  });

  it("rejects everything when both secrets are unset", () => {
    mockEnv.PAYWALL_BYPASS_SECRET = undefined;
    mockEnv.PAYWALL_BYPASS_LEGACY_SECRET = undefined;
    expect(
      hasValidBypass(SANITY_BYPASS_PARAM, {
        articleId: GUID_ARTICLE_ID,
        legacyPostId: "1995874",
      }),
    ).toBe(false);
  });

  it("rejects a missing token", () => {
    expect(
      hasValidBypass(undefined, {
        articleId: GUID_ARTICLE_ID,
        legacyPostId: "1995874",
      }),
    ).toBe(false);
  });
});
