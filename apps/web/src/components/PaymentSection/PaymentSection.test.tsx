import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PaymentSection } from "@/components/PaymentSection/PaymentSection";
import { render, screen } from "@/lib/test/test-utils";

describe("PaymentSection", () => {
  it("renders purchase, skip, and legal text in the full variant", () => {
    render(
      <PaymentSection
        showPaymentMethod
        cardLast4="1234"
        onChangePaymentMethod={() => {}}
        showPurchaseButton
        showSkipCta
        showLegalText
        onPurchase={() => {}}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    expect(
      screen.getByText("Your card ending in 1234 will be charged."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Change payment method" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
    expect(
      screen.getByText(/By purchasing, you agree to our/),
    ).toBeInTheDocument();
  });

  it("renders purchase and skip only in the buttons-only variant", () => {
    render(
      <PaymentSection
        showPaymentMethod={false}
        onChangePaymentMethod={() => {}}
        showPurchaseButton
        showSkipCta
        showLegalText={false}
        onPurchase={() => {}}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
    expect(
      screen.queryByText(/By purchasing, you agree to our/),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Your card ending in/)).not.toBeInTheDocument();
  });

  it("calls purchase and skip handlers", async () => {
    const user = userEvent.setup();
    const onPurchase = vi.fn();
    const onSkip = vi.fn();

    render(
      <PaymentSection
        showPaymentMethod={true}
        onChangePaymentMethod={() => {}}
        showPurchaseButton
        showSkipCta
        showLegalText={false}
        onPurchase={onPurchase}
        onSkip={onSkip}
        isSubmitting={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Purchase" }));
    await user.click(screen.getByRole("button", { name: "Skip" }));

    expect(onPurchase).toHaveBeenCalledOnce();
    expect(onSkip).toHaveBeenCalledOnce();
  });
});
