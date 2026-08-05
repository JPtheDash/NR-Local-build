import { render, screen } from "@/lib/test/test-utils";
import testI18n from "@/lib/test/i18n";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SubscriptionPromotionalOffer } from "@/components/SubscriptionPromotionalOffer/SubscriptionPromotionalOffer";
import type { SubscriptionPromotionalOfferProps } from "@/components/SubscriptionPromotionalOffer/SubscriptionPromotionalOffer";

const savedPaymentLast4 = "0989";

const plans: SubscriptionPromotionalOfferProps["plans"] = [
  { id: "add-one", name: "The Archive", headline: "Add $1 to your plan" },
  { id: "add-two", name: "The Archive", headline: "Add $2 to your plan" },
];

describe("SubscriptionPromotionalOffer", () => {
  it("renders the headline", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Upgrade Your Plan" }),
    ).toBeInTheDocument();
  });

  it("passes each plan's badge and benefits through to its card", () => {
    const plansWithBadgeAndBenefits: SubscriptionPromotionalOfferProps["plans"] =
      [
        {
          id: "add-one",
          name: "The Archive",
          headline: "Add $1 to your plan",
          benefits: ["Unlimited digital access"],
        },
        {
          id: "add-two",
          name: "The Archive",
          headline: "Add $2 to your plan",
          badge: "Best Deal",
          benefits: ["Ad-free reading"],
        },
      ];
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plansWithBadgeAndBenefits}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(screen.getByText("Best Deal")).toBeInTheDocument();
    expect(screen.getByText("Unlimited digital access")).toBeInTheDocument();
    expect(screen.getByText("Ad-free reading")).toBeInTheDocument();
  });

  it("gives each plan card a distinguishable accessible name even when plan names match", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("radio", {
        name: "Select The Archive: Add $1 to your plan",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", {
        name: "Select The Archive: Add $2 to your plan",
      }),
    ).toBeInTheDocument();
  });

  it("renders exactly two selectable plan cards", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });

  it("renders supported card brand icons in the saved payment method field", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(
      screen.getByDisplayValue(
        testI18n.t("payment.maskedCard", {
          ns: "subscription",
          last4: savedPaymentLast4,
        }),
      ),
    ).toBeInTheDocument();

    const cardInput = screen.getByLabelText(
      testI18n.t("payment.cardLabel", { ns: "subscription" }),
    );
    /* eslint-disable testing-library/no-node-access -- append slot icons are decorative and aria-hidden */
    const appendIcon = cardInput.parentElement?.querySelector(
      '[data-slot="append-icon"]',
    );
    expect(appendIcon?.querySelectorAll("svg")).toHaveLength(4);
    /* eslint-enable testing-library/no-node-access */
  });

  it("renders the Purchase button", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("button", { name: /purchase/i }),
    ).toBeInTheDocument();
  });

  it("selecting a plan card marks it checked and calls onPlanSelect", async () => {
    const user = userEvent.setup();
    const onPlanSelect = vi.fn();
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPlanSelect={onPlanSelect}
        onPurchase={vi.fn()}
      />,
    );

    const [firstCard] = screen.getAllByRole("radio");
    await user.click(firstCard);

    expect(firstCard).toHaveAttribute("aria-checked", "true");
    expect(onPlanSelect).toHaveBeenCalledExactlyOnceWith("add-one");
  });

  it("marks no plan as checked when no default is provided", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toHaveAttribute("aria-checked", "false");
    }
  });

  it("marks the default selected plan as checked", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        defaultSelectedPlanId="add-two"
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    const [firstCard, secondCard] = screen.getAllByRole("radio");
    expect(firstCard).toHaveAttribute("aria-checked", "false");
    expect(secondCard).toHaveAttribute("aria-checked", "true");
  });

  it("only one plan card is selected at a time", async () => {
    const user = userEvent.setup();
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        defaultSelectedPlanId="add-one"
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    const [firstCard, secondCard] = screen.getAllByRole("radio");
    await user.click(secondCard);

    expect(firstCard).toHaveAttribute("aria-checked", "false");
    expect(secondCard).toHaveAttribute("aria-checked", "true");
  });

  it("calls onPurchase when the Purchase button is clicked", async () => {
    const user = userEvent.setup();
    const onPurchase = vi.fn();
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={onPurchase}
      />,
    );

    await user.click(screen.getByRole("button", { name: /purchase/i }));

    expect(onPurchase).toHaveBeenCalledOnce();
  });

  it("renders only the first three plans when given more than three", () => {
    const fourPlans: SubscriptionPromotionalOfferProps["plans"] = [
      ...plans,
      { id: "add-three", name: "The Archive", headline: "Add $3 to your plan" },
      { id: "add-four", name: "The Archive", headline: "Add $4 to your plan" },
    ];
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={fourPlans}
        savedPaymentLast4={savedPaymentLast4}
        onPurchase={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("disables the Purchase button while submitting", () => {
    render(
      <SubscriptionPromotionalOffer
        headline="Upgrade Your Plan"
        plans={plans}
        savedPaymentLast4={savedPaymentLast4}
        isSubmitting
        onPurchase={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: /purchase/i })).toBeDisabled();
  });
});
