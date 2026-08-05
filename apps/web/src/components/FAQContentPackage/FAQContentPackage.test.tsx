import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { FAQContentPackage } from "@/components/FAQContentPackage/FAQContentPackage";
import { mockFaqContentPackage } from "@/components/FAQContentPackage/FAQContentPackage.mocks";

const defaultProps = { ...mockFaqContentPackage, topSpacing: false };

describe("FAQContentPackage", () => {
  it("exposes the package as a region labelled by its title", () => {
    render(<FAQContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("region", { name: "How can we help?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "How can we help?" }),
    ).toBeInTheDocument();
  });

  it("renders the contact heading, email, and phone", () => {
    render(<FAQContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("heading", { level: 3, name: "Still Need Help?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Email: plus@nationalreview.com"),
    ).toBeInTheDocument();
    expect(screen.getByText("555–464–5526")).toBeInTheDocument();
  });

  it("renders the Help Center link", () => {
    render(<FAQContentPackage {...defaultProps} />);

    expect(screen.getByRole("link", { name: "Help Center" })).toHaveAttribute(
      "href",
      "https://help.nationalreview.com",
    );
  });

  it("renders a trigger button for every question", () => {
    render(<FAQContentPackage {...defaultProps} />);

    for (const item of mockFaqContentPackage.items) {
      expect(
        screen.getByRole("button", { name: item.question }),
      ).toBeInTheDocument();
    }
  });

  it("opens the first answer by default and toggles others on click", async () => {
    const user = userEvent.setup();
    render(<FAQContentPackage {...defaultProps} />);

    const [first, second] = mockFaqContentPackage.items;

    expect(
      screen.getByRole("button", { name: first.question }),
    ).toHaveAttribute("aria-expanded", "true");

    const secondTrigger = screen.getByRole("button", {
      name: second.question,
    });
    expect(secondTrigger).toHaveAttribute("aria-expanded", "false");

    await user.click(secondTrigger);
    expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
  });

  it("uses the grid-standard layout", () => {
    render(<FAQContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("region", { name: "How can we help?" }),
    ).toHaveClass("grid-standard");
  });
});
