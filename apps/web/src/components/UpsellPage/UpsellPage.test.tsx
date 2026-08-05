import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import type { DaisyChainContextValue } from "@/hooks/use-daisy-chain";
import { DaisyChainContext } from "@/hooks/use-daisy-chain";
import { UpsellPage } from "@/components/UpsellPage/UpsellPage";

const defaultProps = {
  sessionToken: "test-session-token",
  offerExpiresAt: "May 13th, 2026",
  title: "Upgrade to Print & NRPLUS Digital",
  pricePerWeek: "$0.23",
  savingsAmount: "$78",
  weeklyPrice: "$1.00",
  discountPercent: 60,
  dueToday: "$52.00",
  savedAmount: "$78",
};

const daisyChainDefaults: DaisyChainContextValue = {
  currentStep: "upsell",
  advanceStep: () => {},
  stepData: {},
};

const renderUpsellPage = () =>
  render(
    <DaisyChainContext value={daisyChainDefaults}>
      <UpsellPage {...defaultProps} />
    </DaisyChainContext>,
  );

describe("UpsellPage", () => {
  it("renders the page heading", () => {
    renderUpsellPage();

    expect(
      screen.getByRole("heading", { name: "A discount just for you" }),
    ).toBeInTheDocument();
  });

  it("renders the offer expiry date", () => {
    renderUpsellPage();

    expect(screen.getByText("Offer valid until")).toBeInTheDocument();
    expect(screen.getByText("May 13th, 2026")).toBeInTheDocument();
  });

  it("renders the plan title in the promo card", () => {
    renderUpsellPage();

    expect(
      screen.getByText("Upgrade to Print & NRPLUS Digital"),
    ).toBeInTheDocument();
  });

  it("renders the purchase and skip buttons", () => {
    renderUpsellPage();

    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
  });
});
