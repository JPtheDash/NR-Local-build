import { describe, expect, it } from "vitest";

import {
  mapShippingFormToSubscribeShipping,
  mapSubscribeShippingToRecurly,
} from "@/lib/checkout/shipping-address";
import { shippingFormSchema } from "@/lib/checkout/shipping-form-schema";
import { subscribeShippingSchema } from "@/lib/checkout/subscribe-shipping-schema";

describe("mapShippingFormToSubscribeShipping", () => {
  it("maps form values and omits empty optional fields", () => {
    expect(
      mapShippingFormToSubscribeShipping({
        firstName: "Jane",
        lastName: "Doe",
        company: "",
        addressLine1: "123 Main St",
        addressLine2: "",
        city: "New York",
        country: "US",
        state: "NY",
        postalCode: "10001",
      }),
    ).toEqual({
      firstName: "Jane",
      lastName: "Doe",
      addressLine1: "123 Main St",
      city: "New York",
      state: "NY",
      postalCode: "10001",
      country: "US",
    });
  });

  it("normalizes Canadian postal codes on map", () => {
    expect(
      mapShippingFormToSubscribeShipping({
        firstName: "Jane",
        lastName: "Doe",
        company: "",
        addressLine1: "123 Main St",
        addressLine2: "",
        city: "Toronto",
        country: "CA",
        state: "ON",
        postalCode: "k1a0b1",
      }).postalCode,
    ).toBe("K1A 0B1");
  });
});

describe("mapSubscribeShippingToRecurly", () => {
  it("maps shipping fields to Recurly address format", () => {
    expect(
      mapSubscribeShippingToRecurly({
        firstName: "Jane",
        lastName: "Doe",
        addressLine1: "123 Main St",
        city: "New York",
        state: "NY",
        postalCode: "10001",
        country: "US",
      }),
    ).toEqual({
      address: {
        firstName: "Jane",
        lastName: "Doe",
        street1: "123 Main St",
        city: "New York",
        region: "NY",
        postalCode: "10001",
        country: "US",
      },
    });
  });
});

describe("shippingFormSchema", () => {
  it("accepts valid US ZIP+4", () => {
    expect(
      shippingFormSchema.safeParse({
        firstName: "Jane",
        lastName: "Doe",
        company: "",
        addressLine1: "123 Main St",
        addressLine2: "",
        city: "New York",
        country: "US",
        state: "NY",
        postalCode: "10001-1234",
      }).success,
    ).toBe(true);
  });

  it("rejects a Canadian province for a US address", () => {
    const result = shippingFormSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      company: "",
      addressLine1: "123 Main St",
      addressLine2: "",
      city: "New York",
      country: "US",
      state: "ON",
      postalCode: "10001",
    });
    expect(result.success).toBe(false);
    expect(
      result.success
        ? undefined
        : result.error.issues.find((issue) => issue.path[0] === "state")
            ?.message,
    ).toBe("errors.stateInvalid");
  });

  it("accepts a valid Canadian address", () => {
    expect(
      shippingFormSchema.safeParse({
        firstName: "Jane",
        lastName: "Doe",
        company: "",
        addressLine1: "123 Main St",
        addressLine2: "",
        city: "Toronto",
        country: "CA",
        state: "ON",
        postalCode: "K1A 0B1",
      }).success,
    ).toBe(true);
  });

  it("accepts a hyphenated Canadian postal code", () => {
    expect(
      shippingFormSchema.safeParse({
        firstName: "Jane",
        lastName: "Doe",
        company: "",
        addressLine1: "123 Main St",
        addressLine2: "",
        city: "Toronto",
        country: "CA",
        state: "ON",
        postalCode: "K1A-0B1",
      }).success,
    ).toBe(true);
  });

  it("rejects an invalid Canadian postal code", () => {
    const result = shippingFormSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      company: "",
      addressLine1: "123 Main St",
      addressLine2: "",
      city: "Toronto",
      country: "CA",
      state: "ON",
      postalCode: "10001",
    });
    expect(result.success).toBe(false);
  });
});

describe("subscribeShippingSchema", () => {
  it("accepts valid US shipping", () => {
    expect(
      subscribeShippingSchema.safeParse({
        firstName: "Jane",
        lastName: "Doe",
        addressLine1: "123 Main St",
        city: "New York",
        state: "NY",
        postalCode: "10001",
        country: "US",
      }).success,
    ).toBe(true);
  });

  it("rejects a mismatched US state", () => {
    expect(
      subscribeShippingSchema.safeParse({
        firstName: "Jane",
        lastName: "Doe",
        addressLine1: "123 Main St",
        city: "New York",
        state: "ON",
        postalCode: "10001",
        country: "US",
      }).success,
    ).toBe(false);
  });

  it("accepts and normalizes Canadian shipping including hyphenated input", () => {
    const spaced = subscribeShippingSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      addressLine1: "123 Main St",
      city: "Toronto",
      state: "ON",
      postalCode: "K1A0B1",
      country: "CA",
    });
    expect(spaced.success).toBe(true);
    expect(spaced.success ? spaced.data.postalCode : undefined).toBe("K1A 0B1");

    const hyphenated = subscribeShippingSchema.safeParse({
      firstName: "Jane",
      lastName: "Doe",
      addressLine1: "123 Main St",
      city: "Toronto",
      state: "ON",
      postalCode: "K1A-0B1",
      country: "CA",
    });
    expect(hyphenated.success).toBe(true);
    expect(hyphenated.success ? hyphenated.data.postalCode : undefined).toBe(
      "K1A 0B1",
    );
  });

  it("rejects an invalid Canadian postal code at the API boundary", () => {
    expect(
      subscribeShippingSchema.safeParse({
        firstName: "Jane",
        lastName: "Doe",
        addressLine1: "123 Main St",
        city: "Toronto",
        state: "ON",
        postalCode: "10001",
        country: "CA",
      }).success,
    ).toBe(false);
  });
});
