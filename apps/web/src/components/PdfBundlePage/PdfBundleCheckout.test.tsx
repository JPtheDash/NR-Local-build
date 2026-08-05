import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { PdfBundleCheckout } from "@/components/PdfBundlePage/PdfBundleCheckout";
import { CHECKOUT_SESSION_PDF_ARTICLE_ID } from "@/lib/test/msw/handlers/checkout-session";
import { paymentMethodsEmptyHandler } from "@/lib/test/msw/handlers/payment-methods";
import { server } from "@/lib/test/msw/server";
import { render, screen, waitFor } from "@/lib/test/test-utils";

const defaultProps = {
  articleIds: [CHECKOUT_SESSION_PDF_ARTICLE_ID, "article-2"],
  recommId: "rec-1",
};

const subscribeSuccessHandler = http.post("/api/checkout/subscribe", () =>
  HttpResponse.json({
    kind: "pdf",
    invoiceNumber: "1001",
    accountCreated: false,
    bundleId: "bundle-42",
  }),
);

const subscribeThreeDSHandler = http.post("/api/checkout/subscribe", () =>
  HttpResponse.json(
    {
      error: {
        code: "THREE_D_SECURE_REQUIRED",
        message: "3DS required",
        details: { actionTokenId: "act-1" },
      },
    },
    { status: 422 },
  ),
);

describe("PdfBundleCheckout", () => {
  it("shows the buy CTA once a stored payment method is found", async () => {
    render(<PdfBundleCheckout {...defaultProps} />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Buy as PDF" }),
      ).toBeInTheDocument();
    });
  });

  it("asks for a payment method when none is stored", async () => {
    server.use(paymentMethodsEmptyHandler);

    render(<PdfBundleCheckout {...defaultProps} />);

    await waitFor(() => {
      expect(
        screen.getByText(
          "Add a payment method to your account to buy this bundle with one click.",
        ),
      ).toBeInTheDocument();
    });
  });

  it("shows the priced confirm step after the CTA click", async () => {
    const user = userEvent.setup();
    render(<PdfBundleCheckout {...defaultProps} />);

    await user.click(await screen.findByRole("button", { name: "Buy as PDF" }));

    await waitFor(() => {
      expect(screen.getByText("Confirm your purchase")).toBeInTheDocument();
    });
    expect(screen.getByText(/\$9\.99/)).toBeInTheDocument();
    expect(screen.getByText(/visa ending in 4242/)).toBeInTheDocument();
  });

  it("completes the purchase and offers the download link", async () => {
    server.use(subscribeSuccessHandler);
    const user = userEvent.setup();
    render(<PdfBundleCheckout {...defaultProps} />);

    await user.click(await screen.findByRole("button", { name: "Buy as PDF" }));
    await user.click(
      await screen.findByRole("button", { name: "Confirm purchase" }),
    );

    await waitFor(() => {
      expect(screen.getByText("Your bundle is ready")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: "Download your PDF" }),
    ).toHaveAttribute("href", "/api/pdf-bundles/bundle-42");
  });

  it("explains a 3DS challenge instead of failing silently", async () => {
    server.use(subscribeThreeDSHandler);
    const user = userEvent.setup();
    render(<PdfBundleCheckout {...defaultProps} />);

    await user.click(await screen.findByRole("button", { name: "Buy as PDF" }));
    await user.click(
      await screen.findByRole("button", { name: "Confirm purchase" }),
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/extra verification/);
    });
  });

  it("returns to the CTA when the confirm step is cancelled", async () => {
    const user = userEvent.setup();
    render(<PdfBundleCheckout {...defaultProps} />);

    await user.click(await screen.findByRole("button", { name: "Buy as PDF" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(
      screen.getByRole("button", { name: "Buy as PDF" }),
    ).toBeInTheDocument();
  });
});
