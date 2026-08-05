import { describe, expect, it } from "vitest";

import { resolveBillingName } from "@/components/PaymentForm/billing-name";
import {
  DEFAULT_RECURLY_TOKEN_MESSAGES,
  formatRecurlyTokenError,
} from "@/components/PaymentForm/use-recurly-token-messages";

describe("resolveBillingName", () => {
  it("uses first and last name when both are present", () => {
    expect(
      resolveBillingName({
        firstName: "Jane",
        lastName: "Doe",
        email: "jane@example.com",
      }),
    ).toEqual({ firstName: "Jane", lastName: "Doe" });
  });

  it("uses email for both fields when both names are null", () => {
    expect(
      resolveBillingName({
        firstName: null,
        lastName: null,
        email: "jane.doe@example.com",
      }),
    ).toEqual({
      firstName: "jane.doe@example.com",
      lastName: "jane.doe@example.com",
    });
  });

  it("uses email for firstName when only firstName is null", () => {
    expect(
      resolveBillingName({
        firstName: null,
        lastName: "Doe",
        email: "jane@example.com",
      }),
    ).toEqual({ firstName: "jane@example.com", lastName: "Doe" });
  });

  it("uses email for lastName when only lastName is null", () => {
    expect(
      resolveBillingName({
        firstName: "Jane",
        lastName: null,
        email: "jane@example.com",
      }),
    ).toEqual({ firstName: "Jane", lastName: "jane@example.com" });
  });

  it("truncates email fallback to 50 characters", () => {
    const longEmail =
      "averylongemailaddressthatexceedsfiftycharacters@example.com";
    expect(
      resolveBillingName({ firstName: null, lastName: null, email: longEmail }),
    ).toEqual({
      firstName: longEmail.slice(0, 50),
      lastName: longEmail.slice(0, 50),
    });
  });
});

describe("formatRecurlyTokenError", () => {
  it("maps known field errors to checkout copy", () => {
    expect(
      formatRecurlyTokenError(
        {
          message: "There was an error validating your request.",
          fields: ["postal_code"],
        },
        DEFAULT_RECURLY_TOKEN_MESSAGES,
      ),
    ).toBe(DEFAULT_RECURLY_TOKEN_MESSAGES.zipRequired);
  });

  it("uses validation fallback for unknown fields", () => {
    expect(
      formatRecurlyTokenError(
        {
          message: "There was an error validating your request.",
          fields: ["unknown_field"],
        },
        DEFAULT_RECURLY_TOKEN_MESSAGES,
      ),
    ).toBe(DEFAULT_RECURLY_TOKEN_MESSAGES.validationFailed);
  });
});
