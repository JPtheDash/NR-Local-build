import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

// Mirrors the reserved-prefix list in src/proxy.ts closely enough to avoid
// picking a non-article link when hunting for a real /[section]/[slug]-shaped
// href on the homepage — it doesn't need to be exact, just good enough to
// skip obvious non-article routes.
const NON_ARTICLE_FIRST_SEGMENTS = new Set([
  "magazine",
  "podcasts",
  "videos",
  "authors",
  "topics",
  "tags",
  "subscribe",
  "checkout",
  "paywall",
  "article",
  "feed",
  "frequently-asked-questions",
  "pdf-bundle",
  "studio",
  "api",
  "logout",
  "offline",
  "serwist",
  "sign-in",
  "sign-up",
  "welcome",
]);

// These cover what's verifiable against the site's real, already-published
// content without needing a seeded gated-article fixture: that the proxy's
// /paywall/[ents]/... rewrite stays fully transparent to ordinary browsing,
// and that a guessed /paywall/ URL never survives navigation. Scenarios that
// need a specific accessLevel-gated article (teaser rendering, a valid
// ?bypass_key= unlocking it, a real entitled session seeing full content)
// require a seeded fixture article in the target environment and are not
// covered here yet.

async function findArticleHref(page: Page): Promise<string> {
  const hrefs = await page
    .locator("a[href]")
    .evaluateAll((anchors) =>
      anchors
        .map((anchor) => anchor.getAttribute("href"))
        .filter((href): href is string => href != null),
    );

  const articleHref = hrefs.find((href) => {
    const segments = href.split("/").filter(Boolean);
    return (
      segments.length === 2 && !NON_ARTICLE_FIRST_SEGMENTS.has(segments[0])
    );
  });

  if (articleHref == null) {
    throw new Error("expected an article-shaped link on the homepage");
  }

  return articleHref;
}

test("an ordinary article renders through the proxy's rewrite without leaking the internal /paywall/ path", async ({
  page,
}) => {
  await page.goto("/");
  const href = await findArticleHref(page);

  const response = await page.goto(href);
  expect(response?.ok()).toBe(true);

  // The visitor's URL bar must always show the public path — the proxy
  // rewrite to /paywall/[ents]/... happens server-side and must never be
  // visible or navigable to from the rendered page.
  expect(page.url()).not.toContain("/paywall/");
  expect(new URL(page.url()).pathname).toBe(href);
});

test("guessing an internal /paywall/ URL never grants more than the visitor's real session", async ({
  page,
}) => {
  await page.goto("/");
  const href = await findArticleHref(page);

  // An anonymous visitor spoofing an entitled variant directly must be
  // re-derived from their real (anonymous) session, not served as requested.
  const response = await page.goto(`/paywall/dca${href}`);
  expect(response?.ok()).toBe(true);
  expect(page.url()).not.toContain("dca");
});
