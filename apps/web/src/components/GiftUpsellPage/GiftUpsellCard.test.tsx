import { useState } from "react";

import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { GiftFormFields } from "@/components/GiftUpsellPage/GiftFormFields";
import { GiftUpsellCard } from "@/components/GiftUpsellPage/GiftUpsellCard";

const plans = [
  { value: "1-month", label: "1 Month", badge: "$7.99" },
  { value: "3-months", label: "3 Months", badge: "$19.99" },
];

const cardProps = {
  title: "Gift a Digital Subscription",
  subtitle: "Give the gift of a National Review Digital Subscription",
  pricePerWeek: "$0.50",
  savingsAmount: "$26",
  weeklyPrice: "$0.50",
  discountPercent: 50,
  dueToday: "$26.00",
  savedAmount: "$26",
};

const GiftUpsellCardWithForm = () => {
  const [planValue, setPlanValue] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [anonymous, setAnonymous] = useState(false);

  return (
    <GiftUpsellCard
      {...cardProps}
      selectedTopSlot={
        <GiftFormFields
          plans={plans}
          planValue={planValue}
          onPlanValueChange={setPlanValue}
          recipientEmail={recipientEmail}
          onRecipientEmailChange={setRecipientEmail}
          message={message}
          onMessageChange={setMessage}
          anonymous={anonymous}
          onAnonymousChange={setAnonymous}
        />
      }
    />
  );
};

describe("GiftUpsellCard", () => {
  it("renders the gift plan title", () => {
    render(<GiftUpsellCardWithForm />);

    expect(screen.getByText("Gift a Digital Subscription")).toBeInTheDocument();
  });

  it("renders the subtitle", () => {
    render(<GiftUpsellCardWithForm />);

    expect(
      screen.getByText(
        "Give the gift of a National Review Digital Subscription",
      ),
    ).toBeInTheDocument();
  });

  it("renders the price and savings badge in the unselected state", () => {
    render(<GiftUpsellCardWithForm />);

    expect(screen.getByText("$0.50 per week")).toBeInTheDocument();
    expect(screen.getByText("Save $26")).toBeInTheDocument();
  });

  it("does not show the gift form fields when unselected", () => {
    render(<GiftUpsellCardWithForm />);

    expect(
      screen.queryByLabelText("Recipient's email address"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Due Today")).not.toBeInTheDocument();
  });

  it("shows the gift form fields after selecting the card", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    await user.click(
      screen.getByRole("checkbox", { name: "Gift a Digital Subscription" }),
    );

    expect(
      screen.getByLabelText("Recipient's email address"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Message to recipient (optional)"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Send gift anonymously" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Due Today")).toBeInTheDocument();
    expect(screen.getByText("$26.00")).toBeInTheDocument();
  });

  it("shows the plan radio options after selecting the card", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    await user.click(
      screen.getByRole("checkbox", { name: "Gift a Digital Subscription" }),
    );

    expect(screen.getByRole("radio", { name: /1 Month/i })).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: /3 Months/i }),
    ).toBeInTheDocument();
  });

  it("hides the savings badge after selecting the card", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    await user.click(
      screen.getByRole("checkbox", { name: "Gift a Digital Subscription" }),
    );

    expect(screen.queryByText("Save $26")).not.toBeInTheDocument();
  });

  it("marks the checkbox as checked when selected", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    const checkbox = screen.getByRole("checkbox", {
      name: "Gift a Digital Subscription",
    });

    expect(checkbox).toHaveAttribute("aria-checked", "false");

    await user.click(checkbox);

    expect(checkbox).toHaveAttribute("aria-checked", "true");
  });

  it("updates the recipient email when typed", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    await user.click(
      screen.getByRole("checkbox", { name: "Gift a Digital Subscription" }),
    );

    const emailInput = screen.getByLabelText("Recipient's email address");
    await user.type(emailInput, "friend@example.com");

    expect(emailInput).toHaveValue("friend@example.com");
  });

  it("shows the character count for the message field", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    await user.click(
      screen.getByRole("checkbox", { name: "Gift a Digital Subscription" }),
    );

    expect(screen.getByText("0/400")).toBeInTheDocument();

    const messageField = screen.getByLabelText(
      "Message to recipient (optional)",
    );
    await user.type(messageField, "Happy birthday!");

    expect(screen.getByText("15/400")).toBeInTheDocument();
  });

  it("toggles anonymous when the send anonymously checkbox is clicked", async () => {
    const user = userEvent.setup();
    render(<GiftUpsellCardWithForm />);

    await user.click(
      screen.getByRole("checkbox", { name: "Gift a Digital Subscription" }),
    );

    const anonymousCheckbox = screen.getByRole("checkbox", {
      name: "Send gift anonymously",
    });

    expect(anonymousCheckbox).toHaveAttribute("aria-checked", "false");

    await user.click(anonymousCheckbox);

    expect(anonymousCheckbox).toHaveAttribute("aria-checked", "true");
  });
});
