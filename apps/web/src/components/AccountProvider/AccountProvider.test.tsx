import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccountProvider } from "@/components/AccountProvider/AccountProvider";
import { useAccount } from "@/components/AccountProvider/use-account";
import {
  mockPromoBanner,
  mockSubscription,
} from "@/components/AccountSummary/AccountSummary.mocks";
import { render, screen, waitFor } from "@/lib/test/test-utils";

function AccountConsumer() {
  const { subscription, refetchSubscription, promoBanner } = useAccount();

  return (
    <>
      <span>{subscription?.planName ?? "none"}</span>
      <span>{promoBanner?.headline ?? "no-banner"}</span>
      <span>
        {subscription?.billingAddress?.lines.join(", ") ?? "no-address"}
      </span>
      <span>{subscription?.paymentMethod?.last4 ?? "no-payment"}</span>
      <button
        type="button"
        onClick={() => {
          void refetchSubscription();
        }}
      >
        Refetch
      </button>
    </>
  );
}

describe("AccountProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("provides the server-resolved initial subscription, billing address, and payment method to consumers", () => {
    render(
      <AccountProvider
        initialPromoBanner={null}
        initialSubscription={mockSubscription}
      >
        <AccountConsumer />
      </AccountProvider>,
    );

    expect(screen.getByText(mockSubscription.planName)).toBeInTheDocument();
    expect(
      screen.getByText(mockSubscription.billingAddress?.lines.join(", ") ?? ""),
    ).toBeInTheDocument();
    expect(
      screen.getByText(mockSubscription.paymentMethod?.last4 ?? ""),
    ).toBeInTheDocument();
  });

  it("renders as a signed-out no-op when initialSubscription is null", () => {
    render(
      <AccountProvider initialPromoBanner={null} initialSubscription={null}>
        <AccountConsumer />
      </AccountProvider>,
    );

    expect(screen.getByText("none")).toBeInTheDocument();
    expect(screen.getByText("no-address")).toBeInTheDocument();
    expect(screen.getByText("no-payment")).toBeInTheDocument();
  });

  it("provides the server-resolved promo banner to consumers", () => {
    render(
      <AccountProvider
        initialPromoBanner={mockPromoBanner}
        initialSubscription={mockSubscription}
      >
        <AccountConsumer />
      </AccountProvider>,
    );

    expect(screen.getByText("Upgrade to NR Plus")).toBeInTheDocument();
  });

  it("refetchSubscription updates context state for all consumers", async () => {
    const updatedSubscription = {
      ...mockSubscription,
      planName: "Monthly Digital Edition",
    };
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ subscription: updatedSubscription }, { status: 200 }),
        ),
    );

    render(
      <AccountProvider
        initialPromoBanner={null}
        initialSubscription={mockSubscription}
      >
        <AccountConsumer />
        <AccountConsumer />
      </AccountProvider>,
    );

    const user = userEvent.setup();
    const [refetchButton] = screen.getAllByRole("button", {
      name: "Refetch",
    });
    await user.click(refetchButton);

    await waitFor(() => {
      expect(screen.getAllByText(updatedSubscription.planName)).toHaveLength(2);
    });
  });

  it("has correct displayName", () => {
    expect(AccountProvider.displayName).toBe("AccountProvider");
  });
});
