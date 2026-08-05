import { describe, expect, it } from "vitest";

import {
  dollarsToCents,
  isBookEligibleDonation,
  isValidDonationAmountCents,
} from "@/lib/donate/constants";

describe("donation amount helpers", () => {
  it("converts dollars to cents", () => {
    expect(dollarsToCents(1)).toBe(100);
    expect(dollarsToCents(50)).toBe(5000);
    expect(dollarsToCents(10_000)).toBe(1_000_000);
  });

  it("accepts amounts within the configured range", () => {
    expect(isValidDonationAmountCents(100, 100, 1_000_000)).toBe(true);
    expect(isValidDonationAmountCents(5000, 100, 1_000_000)).toBe(true);
    expect(isValidDonationAmountCents(1_000_000, 100, 1_000_000)).toBe(true);
  });

  it("rejects amounts outside the configured range", () => {
    expect(isValidDonationAmountCents(0, 100, 1_000_000)).toBe(false);
    expect(isValidDonationAmountCents(50, 100, 1_000_000)).toBe(false);
    expect(isValidDonationAmountCents(1_000_001, 100, 1_000_000)).toBe(false);
    expect(isValidDonationAmountCents(10.5, 100, 1_000_000)).toBe(false);
  });

  it("flags book eligibility at or above the configured threshold", () => {
    expect(isBookEligibleDonation(4999, 5000)).toBe(false);
    expect(isBookEligibleDonation(5000, 5000)).toBe(true);
    expect(isBookEligibleDonation(5000, null)).toBe(false);
    expect(isBookEligibleDonation(5000, undefined)).toBe(false);
  });
});
