import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MakeADonation } from "@/components/MakeADonation/MakeADonation";

describe("MakeADonation", () => {
  it("renders the heading", () => {
    render(<MakeADonation />);

    expect(
      screen.getByRole("heading", { name: /make a donation/i }),
    ).toBeInTheDocument();
  });

  it("renders the free book promotion copy", () => {
    render(<MakeADonation />);

    expect(
      screen.getByText(/free book with a donation of \$50 or more/i),
    ).toBeInTheDocument();
  });

  it("renders all three predefined amount buttons", () => {
    render(<MakeADonation />);

    expect(screen.getByRole("button", { name: "$1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "$10" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "$50" })).toBeInTheDocument();
  });

  it("renders the custom amount input", () => {
    render(<MakeADonation />);

    expect(
      screen.getByRole("textbox", { name: /custom donation amount/i }),
    ).toBeInTheDocument();
  });

  it("renders Donate and Skip buttons", () => {
    render(<MakeADonation />);

    expect(screen.getByRole("button", { name: /donate/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /skip/i })).toBeInTheDocument();
  });

  it("disables Donate button when no amount is selected or entered", () => {
    render(<MakeADonation />);

    expect(screen.getByRole("button", { name: /donate/i })).toBeDisabled();
  });

  it("enables Donate after selecting a predefined amount", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    await user.click(screen.getByRole("button", { name: "$10" }));

    expect(screen.getByRole("button", { name: /donate/i })).not.toBeDisabled();
  });

  it("enables Donate after entering a valid custom amount", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    await user.type(
      screen.getByRole("textbox", { name: /custom donation amount/i }),
      "25",
    );

    expect(screen.getByRole("button", { name: /donate/i })).not.toBeDisabled();
  });

  it("clears predefined selection when typing a custom amount", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    await user.click(screen.getByRole("button", { name: "$50" }));
    expect(screen.getByRole("button", { name: /donate/i })).not.toBeDisabled();

    await user.type(
      screen.getByRole("textbox", { name: /custom donation amount/i }),
      "100",
    );

    expect(screen.getByRole("button", { name: "$50" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: /donate/i })).not.toBeDisabled();
  });

  it("shows a validation error on blur for a non-numeric custom amount", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    const input = screen.getByRole("textbox", {
      name: /custom donation amount/i,
    });
    await user.type(input, "abc");
    await user.tab();

    expect(
      screen.getByText(/please enter a valid donation amount/i),
    ).toBeInTheDocument();
  });

  it("disables Donate when custom amount is invalid", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    const input = screen.getByRole("textbox", {
      name: /custom donation amount/i,
    });
    await user.type(input, "abc");
    await user.tab();

    expect(screen.getByRole("button", { name: /donate/i })).toBeDisabled();
  });

  it("does not show an error for an empty input on blur", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    const input = screen.getByRole("textbox", {
      name: /custom donation amount/i,
    });
    await user.click(input);
    await user.tab();

    expect(
      screen.queryByText(/please enter a valid donation amount/i),
    ).not.toBeInTheDocument();
  });

  it("calls onSkip when Skip is clicked", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    render(<MakeADonation onSkip={onSkip} />);

    await user.click(screen.getByRole("button", { name: /skip/i }));

    expect(onSkip).toHaveBeenCalledOnce();
  });

  it("Skip button is always enabled (never disabled)", () => {
    render(<MakeADonation />);

    expect(screen.getByRole("button", { name: /skip/i })).not.toBeDisabled();
  });

  it("calls onDonate with the numeric value of the predefined amount", async () => {
    const user = userEvent.setup();
    const onDonate = vi.fn();
    render(<MakeADonation onDonate={onDonate} />);

    await user.click(screen.getByRole("button", { name: "$10" }));
    await user.click(screen.getByRole("button", { name: /donate/i }));

    expect(onDonate).toHaveBeenCalledWith(10);
  });

  it("calls onDonate with the numeric value of the custom amount", async () => {
    const user = userEvent.setup();
    const onDonate = vi.fn();
    render(<MakeADonation onDonate={onDonate} />);

    await user.type(
      screen.getByRole("textbox", { name: /custom donation amount/i }),
      "75",
    );
    await user.click(screen.getByRole("button", { name: /donate/i }));

    expect(onDonate).toHaveBeenCalledWith(75);
  });

  it("clears custom amount when the clear button is clicked", async () => {
    const user = userEvent.setup();
    render(<MakeADonation />);

    const input = screen.getByRole("textbox", {
      name: /custom donation amount/i,
    });
    await user.type(input, "50");

    await user.click(
      screen.getByRole("button", { name: /clear donation amount/i }),
    );

    expect(input).toHaveValue("");
  });

  it("renders the book cover image when bookCoverSrc is provided", () => {
    render(<MakeADonation bookCoverSrc="/book.jpg" />);

    expect(screen.getByRole("presentation")).toBeInTheDocument();
  });

  it("renders the legal text with Terms of Sale, Terms of Service, and Privacy Policy links", () => {
    render(
      <MakeADonation
        termsOfSaleHref="/tos-sale"
        termsOfServiceHref="/tos"
        privacyPolicyHref="/privacy"
      />,
    );

    expect(
      screen.getByRole("link", { name: /terms of sale/i }),
    ).toHaveAttribute("href", "/tos-sale");
    expect(
      screen.getByRole("link", { name: /terms of service/i }),
    ).toHaveAttribute("href", "/tos");
    expect(
      screen.getByRole("link", { name: /privacy policy/i }),
    ).toHaveAttribute("href", "/privacy");
  });
});
