import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { Alert } from "./Alert";

const defaultProps = {
  message: "Your order has been confirmed.",
  dismissLabel: "Dismiss alert",
};

describe("Alert", () => {
  it("renders the message", () => {
    render(<Alert {...defaultProps} />);

    expect(
      screen.getByText("Your order has been confirmed."),
    ).toBeInTheDocument();
  });

  it("renders the dismiss button with the provided label", () => {
    render(<Alert {...defaultProps} />);

    expect(
      screen.getByRole("button", { name: "Dismiss alert" }),
    ).toBeInTheDocument();
  });

  it("hides the alert when the dismiss button is clicked", async () => {
    const user = userEvent.setup();
    render(<Alert {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "Dismiss alert" }));

    expect(
      screen.queryByText("Your order has been confirmed."),
    ).not.toBeInTheDocument();
  });
});
