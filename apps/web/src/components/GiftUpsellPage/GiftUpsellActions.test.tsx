import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { GiftUpsellActions } from "@/components/GiftUpsellPage/GiftUpsellActions";

describe("GiftUpsellActions", () => {
  it("renders the purchase and skip buttons", () => {
    render(<GiftUpsellActions onPurchase={vi.fn()} onSkip={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
  });

  it("renders the legal agreement text with links", () => {
    render(<GiftUpsellActions onPurchase={vi.fn()} onSkip={vi.fn()} />);

    expect(screen.getByRole("link", { name: "Terms of Sale" })).toHaveAttribute(
      "href",
      "/terms-of-sale",
    );
    expect(
      screen.getByRole("link", { name: "Terms of Service" }),
    ).toHaveAttribute("href", "/terms-of-service");
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toHaveAttribute("href", "/privacy-policy");
  });

  it("calls onPurchase when the purchase button is clicked", async () => {
    const user = userEvent.setup();
    const onPurchase = vi.fn();
    render(<GiftUpsellActions onPurchase={onPurchase} onSkip={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Purchase" }));

    expect(onPurchase).toHaveBeenCalledOnce();
  });

  it("calls onSkip when the skip button is clicked", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    render(<GiftUpsellActions onPurchase={vi.fn()} onSkip={onSkip} />);

    await user.click(screen.getByRole("button", { name: "Skip" }));

    expect(onSkip).toHaveBeenCalledOnce();
  });
});
