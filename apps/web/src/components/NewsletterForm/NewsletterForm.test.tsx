import userEvent from "@testing-library/user-event";

import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { NewsletterForm } from "@/components/NewsletterForm/NewsletterForm";

describe("NewsletterForm", () => {
  it("renders default size copy and email field", () => {
    render(<NewsletterForm size="default" />);

    expect(
      screen.getByRole("heading", {
        name: "Enter your email to subscribe to the selected newsletters",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("You've selected 1 newsletter"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Email address" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Subscribe" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Terms of Service and Privacy Policy/),
    ).toBeInTheDocument();
  });

  it("places the disclaimer below the subscribe button in the default size", () => {
    render(<NewsletterForm size="default" />);

    const disclaimer = screen.getByText(/Terms of Service and Privacy Policy/);
    const subscribe = screen.getByRole("button", { name: "Subscribe" });

    expect(
      subscribe.compareDocumentPosition(disclaimer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("renders compact layout with disclaimer visible", () => {
    render(<NewsletterForm size="compact" />);

    expect(
      screen.getByText(/Terms of Service and Privacy Policy/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        name: "Enter your email to subscribe to the selected newsletters",
      }),
    ).not.toBeInTheDocument();
  });

  it("places the disclaimer above the subscription row in the compact size", () => {
    render(<NewsletterForm size="compact" />);

    const disclaimer = screen.getByText(/Terms of Service and Privacy Policy/);
    const subscribe = screen.getByRole("button", { name: "Subscribe" });

    expect(
      disclaimer.compareDocumentPosition(subscribe) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("shows success state for default size", () => {
    render(<NewsletterForm size="default" subscribeStatus="success" />);

    expect(
      screen.getByRole("heading", {
        name: "Thank you for subscribing to National Review!",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Check your inbox for a confirmation email."),
    ).toBeInTheDocument();
  });

  it("calls onSubscribe with the entered email", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();

    render(<NewsletterForm onSubscribe={onSubscribe} size="default" />);

    await user.type(
      screen.getByRole("textbox", { name: "Email address" }),
      "reader@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(onSubscribe).toHaveBeenCalledWith("reader@example.com");
  });

  it("does not subscribe with an empty email", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();

    render(<NewsletterForm onSubscribe={onSubscribe} size="default" />);

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(onSubscribe).not.toHaveBeenCalled();
    expect(screen.getByTestId("newsletter-form")).toBeInTheDocument();
  });

  it("has correct displayName", () => {
    expect(NewsletterForm.displayName).toBe("NewsletterForm");
  });

  it("keeps the field label visible in the inline size", () => {
    render(
      <NewsletterForm
        emailLabel="Subscribe to Capital Matters Newsletter"
        size="inline"
      />,
    );

    const label = screen.getByText("Subscribe to Capital Matters Newsletter");
    expect(label).toBeInTheDocument();
    expect(label).not.toHaveClass("sr-only");
  });

  it("still shows the consent disclaimer in the inline size", () => {
    render(<NewsletterForm size="inline" />);

    expect(screen.getByText(/By subscribing, you agree/)).toBeInTheDocument();
  });

  it("shows the subscribed view in the inline size", () => {
    render(<NewsletterForm size="inline" subscribeStatus="success" />);

    expect(
      screen.getByText(/Thank you for subscribing to National Review!/),
    ).toBeInTheDocument();
  });
});
