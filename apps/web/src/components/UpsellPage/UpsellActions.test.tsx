import { render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { UpsellActions } from "@/components/UpsellPage/UpsellActions";

describe("UpsellActions", () => {
  it("renders the purchase button", () => {
    render(
      <UpsellActions
        onPurchase={() => {}}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Purchase" }),
    ).toBeInTheDocument();
  });

  it("renders the skip button", () => {
    render(
      <UpsellActions
        onPurchase={() => {}}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
  });

  it("calls onPurchase when the purchase button is clicked", async () => {
    const user = userEvent.setup();
    const onPurchase = vi.fn();
    render(
      <UpsellActions
        onPurchase={onPurchase}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Purchase" }));

    expect(onPurchase).toHaveBeenCalledOnce();
  });

  it("calls onSkip when the skip button is clicked", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    render(
      <UpsellActions
        onPurchase={() => {}}
        onSkip={onSkip}
        isSubmitting={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Skip" }));

    expect(onSkip).toHaveBeenCalledOnce();
  });

  it("renders the legal agreement text", () => {
    render(
      <UpsellActions
        onPurchase={() => {}}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    expect(screen.getByText(/By purchasing/)).toBeInTheDocument();
  });

  it("renders legal links", () => {
    render(
      <UpsellActions
        onPurchase={() => {}}
        onSkip={() => {}}
        isSubmitting={false}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Terms of Sale" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Terms of Service" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }),
    ).toBeInTheDocument();
  });
});
