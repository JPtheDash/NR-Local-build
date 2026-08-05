import { describe, expect, it } from "vitest";

import {
  countryAddressIssues,
  getAddressRules,
  isValidSubdivision,
  parsePostalCode,
  resolveCheckoutCountrySettings,
} from "./address-rules";

describe("address-rules", () => {
  it("returns US subdivisions and ZIP kind", () => {
    const rules = getAddressRules("US");
    const regions =
      rules.subdivisions.tag === "Allowlist" ? rules.subdivisions.regions : [];
    expect(rules.subdivisions.tag).toBe("Allowlist");
    expect(rules.postalKind).toBe("usZip");
    expect(rules.subdivisionKind).toBe("state");
    expect(regions.some((region) => region.value === "NY")).toBe(true);
    expect(parsePostalCode("US", "10001")).toBe("10001");
    expect(parsePostalCode("US", "10001-1234")).toBe("10001-1234");
    expect(parsePostalCode("US", "1000")).toBeNull();
  });

  it("returns CA provinces and parses spaced, compact, and hyphenated postal codes", () => {
    const rules = getAddressRules("CA");
    const regions =
      rules.subdivisions.tag === "Allowlist" ? rules.subdivisions.regions : [];
    expect(rules.subdivisions.tag).toBe("Allowlist");
    expect(rules.postalKind).toBe("caPostal");
    expect(rules.subdivisionKind).toBe("province");
    expect(regions.some((region) => region.value === "ON")).toBe(true);
    expect(parsePostalCode("CA", "K1A 0B1")).toBe("K1A 0B1");
    expect(parsePostalCode("CA", "K1A0B1")).toBe("K1A 0B1");
    expect(parsePostalCode("CA", "k1a0b1")).toBe("K1A 0B1");
    expect(parsePostalCode("CA", "K1A-0B1")).toBe("K1A 0B1");
    expect(parsePostalCode("CA", "10001")).toBeNull();
  });

  it("validates subdivisions against the country allowlist", () => {
    expect(isValidSubdivision("US", "NY")).toBe(true);
    expect(isValidSubdivision("US", "ON")).toBe(false);
    expect(isValidSubdivision("CA", "ON")).toBe(true);
    expect(isValidSubdivision("CA", "NY")).toBe(false);
    expect(isValidSubdivision("FR", "IDF")).toBe(true);
    expect(isValidSubdivision("US", "")).toBe(false);
  });

  it("parses postal codes by country", () => {
    expect(parsePostalCode("US", "10001")).toBe("10001");
    expect(parsePostalCode("US", "K1A 0B1")).toBeNull();
    expect(parsePostalCode("CA", "K1A 0B1")).toBe("K1A 0B1");
    expect(parsePostalCode("CA", "10001")).toBeNull();
    expect(parsePostalCode("FR", "75001")).toBe("75001");
  });

  it("reports empty and invalid subdivision issues without treating blank postal as a format error", () => {
    expect(
      countryAddressIssues({
        country: "US",
        state: "ON",
        postalCode: "K1A 0B1",
      }),
    ).toEqual([
      { tag: "InvalidSubdivision", subdivisionKind: "state" },
      { tag: "InvalidPostal", postalKind: "usZip" },
    ]);
    expect(
      countryAddressIssues({
        country: "CA",
        state: "",
        postalCode: "",
      }),
    ).toEqual([{ tag: "EmptySubdivision", subdivisionKind: "province" }]);
  });

  it("resolves CMS country settings with safe defaults", () => {
    expect(resolveCheckoutCountrySettings(null)).toEqual({
      availableCountries: ["US"],
      defaultCountry: "US",
    });
    expect(
      resolveCheckoutCountrySettings({
        availableCountries: ["US", "CA", "ZZ"],
        defaultCountry: "CA",
      }),
    ).toEqual({
      availableCountries: ["US", "CA"],
      defaultCountry: "CA",
    });
    expect(
      resolveCheckoutCountrySettings({
        availableCountries: ["CA"],
        defaultCountry: "US",
      }),
    ).toEqual({
      availableCountries: ["CA"],
      defaultCountry: "CA",
    });
  });
});
