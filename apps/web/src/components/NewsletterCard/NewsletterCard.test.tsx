import userEvent from "@testing-library/user-event";

import { NewsletterCard } from "@/components/NewsletterCard/NewsletterCard";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

const theWeekCover = {
  src: "/newsletters/The_Week.svg",
} as const;

const defaultProps = {
  title: "The Week",
  description:
    "National Review’s popular digest of current events, brought to you by the NR Editors.",
  frequencyLabel: "Weekly",
  image: theWeekCover,
} as const;

describe("NewsletterCard", () => {
  it("renders title, badge, and description for large default variant", () => {
    render(<NewsletterCard {...defaultProps} size="lg" variant="default" />);

    expect(
      screen.getByRole("heading", { name: "The Week" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Weekly")).toBeInTheDocument();
    expect(screen.getByText(defaultProps.description)).toBeInTheDocument();
    expect(screen.getByTestId("newsletter-card-media")).toBeInTheDocument();
  });

  it("renders title, badge, and description for small size", () => {
    render(<NewsletterCard {...defaultProps} size="sm" variant="default" />);

    expect(
      screen.getByRole("heading", { name: "The Week" }),
    ).toBeInTheDocument();
    expect(screen.getByText(defaultProps.description)).toBeInTheDocument();
  });

  it("renders select control with accessible name", () => {
    render(<NewsletterCard {...defaultProps} size="lg" />);

    expect(
      screen.getByRole("checkbox", { name: "Select The Week" }),
    ).toBeInTheDocument();
  });

  it("defaults to circular selection control", () => {
    render(<NewsletterCard {...defaultProps} size="lg" />);

    const control = screen.getByRole("checkbox", { name: "Select The Week" });
    expect(control).toHaveAttribute("data-state", "unchecked");
  });

  it("supports circular-add selection control variant", async () => {
    const user = userEvent.setup();

    render(
      <NewsletterCard
        {...defaultProps}
        selectControlVariant="circular-add"
        size="lg"
      />,
    );

    const control = screen.getByRole("checkbox", { name: "Select The Week" });
    expect(control).toHaveAttribute("data-state", "unchecked");

    await user.click(control);

    expect(control).toHaveAttribute("data-state", "checked");
  });

  it("toggles selection when the checkbox is clicked", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();

    render(
      <NewsletterCard
        {...defaultProps}
        onSelectedChange={onSelectedChange}
        size="lg"
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Select The Week" }));

    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });

  it("does not leak selection props onto the article element", () => {
    render(
      <NewsletterCard
        {...defaultProps}
        defaultSelected={false}
        onSelectedChange={vi.fn()}
        selected={false}
        size="lg"
      />,
    );

    const card = screen.getByTestId("newsletter-card");
    expect(card).not.toHaveAttribute("selected");
    expect(card).not.toHaveAttribute("defaultSelected");
  });

  it("hides email form on email variant until selected", () => {
    render(
      <NewsletterCard {...defaultProps} selected={false} variant="email" />,
    );

    expect(
      screen.queryByTestId("newsletter-subscription-form"),
    ).not.toBeInTheDocument();
  });

  it("shows email form when email variant is selected", () => {
    render(<NewsletterCard {...defaultProps} selected variant="email" />);

    expect(
      screen.getByTestId("newsletter-subscription-form"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("pre-fills email for logged-in users", () => {
    render(
      <NewsletterCard
        {...defaultProps}
        defaultEmail="member@example.com"
        selected
        variant="email"
      />,
    );

    expect(screen.getByLabelText("Email")).toHaveValue("member@example.com");
  });

  it("renders disclaimer when provided", () => {
    render(
      <NewsletterCard
        {...defaultProps}
        disclaimer="Terms apply."
        selected
        variant="email"
      />,
    );

    expect(screen.getByText("Terms apply.")).toBeInTheDocument();
  });

  it("shows success message after subscribe", async () => {
    const user = userEvent.setup();

    render(
      <NewsletterCard
        {...defaultProps}
        selected
        successMessage="You are subscribed."
        variant="email"
      />,
    );

    await user.type(screen.getByLabelText("Email"), "reader@example.com");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(screen.getByRole("status")).toHaveTextContent("You are subscribed.");
    expect(screen.getByLabelText("Email")).toHaveValue("reader@example.com");
    expect(
      screen.queryByRole("button", { name: "Subscribe" }),
    ).not.toBeInTheDocument();
  });

  it("does not subscribe with an empty email", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();

    render(
      <NewsletterCard
        {...defaultProps}
        onSubscribe={onSubscribe}
        selected
        variant="email"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(onSubscribe).not.toHaveBeenCalled();
    expect(
      screen.getByTestId("newsletter-subscription-form"),
    ).toBeInTheDocument();
  });

  it("calls onSubscribe with the entered email", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();

    render(
      <NewsletterCard
        {...defaultProps}
        onSubscribe={onSubscribe}
        selected
        subscribeStatus="idle"
        variant="email"
      />,
    );

    await user.type(screen.getByLabelText("Email"), "reader@example.com");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(onSubscribe).toHaveBeenCalledWith("reader@example.com");
  });

  it("renders image when image prop is provided", () => {
    render(
      <NewsletterCard
        {...defaultProps}
        image={{ src: "/newsletters/The_Morning_Jolt.svg" }}
        size="lg"
      />,
    );

    expect(screen.getByTestId("newsletter-card-media")).toBeInTheDocument();
  });

  it("has correct displayName", () => {
    expect(NewsletterCard.displayName).toBe("NewsletterCard");
  });
});
