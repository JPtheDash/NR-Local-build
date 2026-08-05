import { render, screen, waitFor } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CheckoutPageContent } from "@/components/CheckoutPage/CheckoutPageContent";
import { clerkMockState } from "@/lib/test/clerk-mock";
import {
  paymentMethodsEmptyHandler,
  paymentMethodsServerErrorHandler,
  STORED_PAYMENT_METHODS,
} from "@/lib/test/msw/handlers/payment-methods";
import { server } from "@/lib/test/msw/server";

const defaultProps = {
  planCode: "nr-monthly",
  addonCodes: [] as string[],
  countrySettings: {
    availableCountries: ["US"] as const,
    defaultCountry: "US" as const,
  },
};

describe("CheckoutPageContent", () => {
  it("shows the account entry form for unauthenticated users", async () => {
    render(<CheckoutPageContent {...defaultProps} />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Continue" }),
      ).toBeInTheDocument();
    });
  });

  describe("signed-in-stored — signed in with a saved payment method", () => {
    it("shows the saved payment method after fetching", async () => {
      clerkMockState.isSignedIn = true;

      render(<CheckoutPageContent {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText("Payment Method")).toBeInTheDocument();
      });
    });

    it("displays the masked card number for the default method", async () => {
      clerkMockState.isSignedIn = true;

      render(<CheckoutPageContent {...defaultProps} />);

      const { last4 } = STORED_PAYMENT_METHODS[0];
      await waitFor(() => {
        expect(
          screen.getByDisplayValue(`**** **** **** ${last4}`),
        ).toBeInTheDocument();
      });
    });

    it("switches to signed-in-new-card when Change payment method is clicked", async () => {
      const user = userEvent.setup();
      clerkMockState.isSignedIn = true;

      render(<CheckoutPageContent {...defaultProps} />);

      await waitFor(() => {
        expect(screen.getByText("Payment Method")).toBeInTheDocument();
      });

      await user.click(
        screen.getByRole("button", { name: "Change payment method" }),
      );

      expect(screen.queryByText("Payment Method")).not.toBeInTheDocument();
    });
  });

  describe("signed-in-new-card — signed in with no saved payment methods", () => {
    it("does not show the account entry form", async () => {
      clerkMockState.isSignedIn = true;
      server.use(paymentMethodsEmptyHandler);

      render(<CheckoutPageContent {...defaultProps} />);

      await waitFor(() => {
        expect(
          screen.queryByRole("button", { name: "Continue" }),
        ).not.toBeInTheDocument();
      });
    });

    it("does not show the saved payment method UI", async () => {
      clerkMockState.isSignedIn = true;
      server.use(paymentMethodsEmptyHandler);

      render(<CheckoutPageContent {...defaultProps} />);

      await waitFor(() => {
        expect(screen.queryByText("Payment Method")).not.toBeInTheDocument();
      });
    });
  });

  describe("signed-in-new-card fallback — payment methods fetch fails", () => {
    it("does not show the account entry form after an API error", async () => {
      clerkMockState.isSignedIn = true;
      server.use(paymentMethodsServerErrorHandler);

      render(<CheckoutPageContent {...defaultProps} />);

      await waitFor(() => {
        expect(
          screen.queryByRole("button", { name: "Continue" }),
        ).not.toBeInTheDocument();
      });
    });

    it("does not show the saved payment method UI after an API error", async () => {
      clerkMockState.isSignedIn = true;
      server.use(paymentMethodsServerErrorHandler);

      render(<CheckoutPageContent {...defaultProps} />);

      await waitFor(() => {
        expect(screen.queryByText("Payment Method")).not.toBeInTheDocument();
      });
    });
  });
});
