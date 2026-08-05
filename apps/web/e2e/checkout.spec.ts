import { expect, test } from "@playwright/test";

// A never-registered address forces the checkout guest branch
// (goToPayment("not-recognized")), which reaches the payment step
// without any Clerk account or real purchase.
const guestEmail = `e2e-${Date.now()}@example.test`;

test("guest can navigate the subscription funnel to the payment step", async ({
  page,
}) => {
  await page.goto("/");

  // The CTA is rendered in both the mobile and desktop nav shells (same testid);
  // only one is visible at a given viewport, so filter to the visible one.
  await page
    .getByTestId("nav-cta-subscribe")
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/subscribe/);

  await page.getByTestId("plan-card-radio").first().click();
  await page.getByTestId("subscribe-submit").click();
  await expect(page).toHaveURL(/\/checkout\?/);

  await page.getByTestId("signin-email-input").fill(guestEmail);
  await page.getByTestId("signin-email-continue").click();

  await expect(page.getByTestId("checkout-payment-view")).toBeVisible();
});
