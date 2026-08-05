import { describe, expect, it } from "vitest";

import {
  isRecurlyCardBrand,
  matchesExpectedCardNumberLength,
} from "@/components/PaymentForm/map-recurly-card-brand";

describe("mapRecurlyCardBrand", () => {
  it("maps visa", () => {
    expect(isRecurlyCardBrand("visa")).toBe(true);
  });

  it("maps master", () => {
    expect(isRecurlyCardBrand("master")).toBe(true);
  });

  it("maps american_express", () => {
    expect(isRecurlyCardBrand("american_express")).toBe(true);
  });

  it("maps discover", () => {
    expect(isRecurlyCardBrand("discover")).toBe(true);
  });

  it("maps unknown brand to null", () => {
    expect(isRecurlyCardBrand("unknown")).toBe(false);
  });

  it("maps empty string to null", () => {
    expect(isRecurlyCardBrand("")).toBe(false);
  });
});

describe("matchesExpectedCardNumberLength", () => {
  it("accepts a 15-digit american_express number", () => {
    expect(matchesExpectedCardNumberLength("american_express", 15)).toBe(true);
  });

  it("rejects a 16-digit american_express number", () => {
    expect(matchesExpectedCardNumberLength("american_express", 16)).toBe(false);
  });

  it("rejects a 19-digit american_express number", () => {
    expect(matchesExpectedCardNumberLength("american_express", 19)).toBe(false);
  });

  it("accepts a 16-digit visa number", () => {
    expect(matchesExpectedCardNumberLength("visa", 16)).toBe(true);
  });

  it("rejects a 15-digit visa number", () => {
    expect(matchesExpectedCardNumberLength("visa", 15)).toBe(false);
  });

  it("accepts a 16-digit master number", () => {
    expect(matchesExpectedCardNumberLength("master", 16)).toBe(true);
  });

  it("accepts a 16-digit discover number", () => {
    expect(matchesExpectedCardNumberLength("discover", 16)).toBe(true);
  });

  it("accepts any length when brand is undetected", () => {
    expect(matchesExpectedCardNumberLength(null, 19)).toBe(true);
  });
});
