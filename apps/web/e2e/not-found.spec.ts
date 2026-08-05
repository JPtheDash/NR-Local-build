import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

// Next's built-in 404 hoists a `body{background:#fff}` style carrying this class,
// and React keeps hoisted styles across soft navigations — so any match means the
// built-in fallback rendered and later SPA pages are stuck on white.
const BUILTIN_FALLBACK_MARKER = "next-error-h1";

async function hasBuiltinFallbackStyle(page: Page): Promise<boolean> {
  return page.evaluate(
    (marker) =>
      [...document.querySelectorAll("style")].some((style) =>
        (style.textContent ?? "").includes(marker),
      ),
    BUILTIN_FALLBACK_MARKER,
  );
}

async function bodyBackgroundColor(page: Page): Promise<string> {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

// Playwright's CSS locators pierce shadow DOM, and the Next dev-tools overlay
// puts its own <footer>/<h1> in one — so scope to the document's own tree.
const pageFooter = (page: Page) => page.locator("body > footer");
const pageHeading = (page: Page) =>
  page.locator("main").getByRole("heading", { level: 1 });

test("a 404 renders the branded page and returns a 404 status", async ({
  page,
}) => {
  const response = await page.goto("/this-page-does-not-exist");

  expect(response?.status()).toBe(404);
  await expect(pageHeading(page)).toBeVisible();
  await expect(pageFooter(page)).toBeVisible();
  expect(await hasBuiltinFallbackStyle(page)).toBe(false);
});

test("a valid page keeps the site theme after a soft navigation through a 404", async ({
  page,
}) => {
  await page.goto("/");
  const themedBackground = await bodyBackgroundColor(page);

  // Both hops must go through the client router — a hard load never regresses.
  await page.getByRole("link", { name: "The Latest", exact: true }).click();
  await page.waitForURL("**/latest");

  await page.getByRole("link", { name: "The Corner", exact: true }).click();
  await page.waitForURL("**/the-corner");
  await expect(pageHeading(page)).toBeVisible();

  expect(await bodyBackgroundColor(page)).toBe(themedBackground);
  expect(await hasBuiltinFallbackStyle(page)).toBe(false);
  expect(await page.title()).not.toContain("404");
});
