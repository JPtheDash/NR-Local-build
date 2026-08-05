import { describe, expect, it } from "vitest";

import {
  CHECKOUT_UPSELL_ROUTE,
  HOME_ROUTE,
  resolvePostPurchaseDestination,
  resolvePostPurchaseHref,
} from "@/lib/checkout-api";

describe("resolvePostPurchaseDestination", () => {
  it("returns the return URL when there is no daisy chain, regardless of auth signals", () => {
    expect(
      resolvePostPurchaseDestination(
        "/account",
        { wasAuthenticatedAtLanding: false, signedInDuringCheckout: false },
        {},
      ),
    ).toBe("/account");
  });

  it("returns the return URL when the user was authenticated at landing, even with a daisy chain", () => {
    expect(
      resolvePostPurchaseDestination(
        "/account",
        { wasAuthenticatedAtLanding: true, signedInDuringCheckout: false },
        { daisyChainId: "chain-1" },
      ),
    ).toBe("/account");
  });

  it("returns the return URL when the user signed in during checkout, even with a daisy chain", () => {
    expect(
      resolvePostPurchaseDestination(
        "/account",
        { wasAuthenticatedAtLanding: false, signedInDuringCheckout: true },
        { daisyChainId: "chain-1" },
      ),
    ).toBe("/account");
  });

  it("continues the daisy chain when a chain is configured and neither auth signal is set", () => {
    expect(
      resolvePostPurchaseDestination(
        "/account",
        { wasAuthenticatedAtLanding: false, signedInDuringCheckout: false },
        { daisyChainId: "chain-2", planCode: "nr-monthly" },
      ),
    ).toBe(`${CHECKOUT_UPSELL_ROUTE}?nextId=chain-2&plan=nr-monthly`);
  });

  it("returns the upsell route when there is no return URL", () => {
    expect(
      resolvePostPurchaseDestination(
        undefined,
        { wasAuthenticatedAtLanding: true, signedInDuringCheckout: true },
        {},
      ),
    ).toBe(CHECKOUT_UPSELL_ROUTE);
  });
});

describe("resolvePostPurchaseHref", () => {
  it("returns the home route when a guest account was created but sign-in failed, even with no daisy chain", () => {
    expect(
      resolvePostPurchaseHref("/account", false, false, false, true, {}),
    ).toBe(HOME_ROUTE);
  });

  it("continues to the daisy chain when a guest account was created, sign-in succeeded, and neither auth signal is set", () => {
    expect(
      resolvePostPurchaseHref(undefined, true, false, false, true, {
        daisyChainId: "chain-2",
        planCode: "nr-monthly",
      }),
    ).toBe(`${CHECKOUT_UPSELL_ROUTE}?nextId=chain-2&plan=nr-monthly`);
  });

  it("returns the return URL for an already-authenticated purchase with a daisy chain configured", () => {
    expect(
      resolvePostPurchaseHref("/account", true, true, false, false, {
        daisyChainId: "chain-1",
      }),
    ).toBe("/account");
  });

  it("returns the return URL when there is no daisy chain, regardless of account creation", () => {
    expect(
      resolvePostPurchaseHref("/account", true, false, false, true, {}),
    ).toBe("/account");
  });

  it("continues to the daisy chain when no account was created and neither auth signal is set", () => {
    expect(
      resolvePostPurchaseHref("/account", false, false, false, false, {
        daisyChainId: "chain-1",
      }),
    ).toBe(`${CHECKOUT_UPSELL_ROUTE}?nextId=chain-1`);
  });
});
