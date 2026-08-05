import userEvent from "@testing-library/user-event";

import { NewsletterPromo } from "@/components/NewsletterPromo/NewsletterPromo";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

const newsletters = [
  {
    id: "the-week",
    title: "The Week",
    frequency: "Weekly",
    description: "National Review's popular digest of current events.",
  },
  {
    id: "morning-jolt",
    title: "The Morning Jolt",
    frequency: "Daily",
    description: "Jim Geraghty's daily politics newsletter.",
  },
  {
    id: "capital-matters",
    title: "Capital Matters",
    frequency: "Weekly",
    description: "National Review's economics and finance newsletter.",
  },
] as const;

const defaultProps = {
  label: "Stay Informed",
  newsletters,
  onSubscribe: vi.fn(() => Promise.resolve(true)),
} as const;

describe("NewsletterPromo", () => {
  it("renders the section heading", () => {
    render(<NewsletterPromo {...defaultProps} />);

    expect(
      screen.getByRole("heading", { name: "Stay Informed" }),
    ).toBeInTheDocument();
  });

  it("renders all newsletter cards", () => {
    render(<NewsletterPromo {...defaultProps} />);

    expect(
      screen.getAllByRole("heading", { name: "The Week" }),
    ).not.toHaveLength(0);
    expect(
      screen.getAllByRole("heading", { name: "The Morning Jolt" }),
    ).not.toHaveLength(0);
    expect(
      screen.getAllByRole("heading", { name: "Capital Matters" }),
    ).not.toHaveLength(0);
  });

  it("renders the subscription form", () => {
    render(<NewsletterPromo {...defaultProps} />);

    expect(screen.getByTestId("newsletter-form")).toBeInTheDocument();
  });

  it("shows view all link when viewAllHref is provided", () => {
    render(<NewsletterPromo {...defaultProps} viewAllHref="/newsletters" />);

    const link = screen.getByRole("link", { name: "View all newsletters" });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/newsletters");
    expect(link.className).toMatch(/body-xs-regular-italic/);
    expect(link.className).toMatch(/border-b-border-button-tertiary-default/);
  });

  it("does not render view all link when viewAllHref is omitted", () => {
    render(<NewsletterPromo {...defaultProps} />);

    expect(
      screen.queryByRole("link", { name: "View all newsletters" }),
    ).not.toBeInTheDocument();
  });

  it("section is labelled by the heading", () => {
    render(<NewsletterPromo {...defaultProps} />);

    const heading = screen.getByRole("heading", { name: "Stay Informed" });
    const section = screen.getByRole("region", { name: "Stay Informed" });
    expect(section).toBeInTheDocument();
    expect(heading).toBeInTheDocument();
  });

  it("passes selected count to the form when all are selected by default", () => {
    render(<NewsletterPromo {...defaultProps} />);

    expect(
      screen.getByText("You've selected 3 newsletters"),
    ).toBeInTheDocument();
  });

  it("updates selected count when a card is deselected", async () => {
    const user = userEvent.setup();
    render(<NewsletterPromo {...defaultProps} />);

    const checkboxes = screen.getAllByRole("checkbox", {
      name: "Select The Week",
    });
    await user.click(checkboxes[0]);

    expect(
      screen.getByText("You've selected 2 newsletters"),
    ).toBeInTheDocument();
  });

  it("calls onSubscribe with email and selected ids", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn(() => Promise.resolve(true));

    render(<NewsletterPromo {...defaultProps} onSubscribe={onSubscribe} />);

    await user.type(
      screen.getByLabelText("Email address"),
      "reader@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(onSubscribe).toHaveBeenCalledWith("reader@example.com", [
      "the-week",
      "morning-jolt",
      "capital-matters",
    ]);
  });

  it("shows the success state when every subscription succeeds", async () => {
    const user = userEvent.setup();

    render(
      <NewsletterPromo
        {...defaultProps}
        onSubscribe={() => Promise.resolve(true)}
      />,
    );

    await user.type(
      screen.getByLabelText("Email address"),
      "reader@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(
      await screen.findByText("Thank you for subscribing to National Review!"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows an error when any subscription fails", async () => {
    const user = userEvent.setup();

    render(
      <NewsletterPromo
        {...defaultProps}
        onSubscribe={() => Promise.resolve(false)}
      />,
    );

    await user.type(
      screen.getByLabelText("Email address"),
      "reader@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't complete your subscription. Please try again.",
    );
    expect(
      screen.queryByText("Thank you for subscribing to National Review!"),
    ).not.toBeInTheDocument();
  });

  it("shows an error when onSubscribe rejects", async () => {
    const user = userEvent.setup();

    render(
      <NewsletterPromo
        {...defaultProps}
        onSubscribe={() => Promise.reject(new Error("network down"))}
      />,
    );

    await user.type(
      screen.getByLabelText("Email address"),
      "reader@example.com",
    );
    await user.click(screen.getByRole("button", { name: "Subscribe" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't complete your subscription. Please try again.",
    );
  });

  it("renders compact variant with compact form", () => {
    render(<NewsletterPromo {...defaultProps} variant="compact" />);

    expect(screen.getByTestId("newsletter-form")).toBeInTheDocument();
    expect(
      screen.getByText("National Review's popular digest of current events."),
    ).toBeInTheDocument();
  });

  it("renders medium variant with compact form", () => {
    render(<NewsletterPromo {...defaultProps} variant="medium" />);

    expect(screen.getByTestId("newsletter-form")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "The Week" })).toHaveLength(
      1,
    );
  });

  it("stretches the default form to match card height when topSpacing is false", () => {
    render(<NewsletterPromo {...defaultProps} topSpacing={false} />);

    expect(screen.getByTestId("newsletter-form").className).toContain(
      "lg:h-full",
    );
  });
});
