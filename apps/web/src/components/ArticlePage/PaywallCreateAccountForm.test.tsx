import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { clerkMockState, clerkMocks } from "@/lib/test/clerk-mock";
import { navigationMocks } from "@/lib/test/navigation-mock";
import { render, screen, waitFor } from "@/lib/test/test-utils";

import { PaywallCreateAccountForm } from "./PaywallCreateAccountForm";

describe("PaywallCreateAccountForm", () => {
  it("renders the create-account heading", () => {
    render(
      <PaywallCreateAccountForm headingText="Create a free account, or log in to access this article" />,
    );
    expect(
      screen.getByRole("heading", {
        name: "Create a free account, or log in to access this article",
      }),
    ).toBeInTheDocument();
  });

  it("hides the first-time sign-up prompt", () => {
    render(
      <PaywallCreateAccountForm headingText="Create a free account, or log in to access this article" />,
    );
    expect(screen.queryByText("First time here?")).not.toBeInTheDocument();
  });

  it("links the legal agreement to the terms and privacy policy pages", () => {
    render(
      <PaywallCreateAccountForm headingText="Create a free account, or log in to access this article" />,
    );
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

  it("refreshes the page once an in-page sign-in completes", async () => {
    const user = userEvent.setup();
    clerkMocks.signIn.create.mockResolvedValue({});
    render(
      <PaywallCreateAccountForm headingText="Create a free account, or log in to access this article" />,
    );

    await user.type(screen.getByLabelText("Email*"), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Enter password" });

    clerkMocks.signIn.password.mockImplementation(() => {
      clerkMockState.signInStatus = "complete";
      return Promise.resolve({});
    });
    clerkMocks.signIn.finalize.mockResolvedValue({});
    await user.type(screen.getByLabelText("Password*"), "hunter2");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await waitFor(() =>
      expect(navigationMocks.refresh).toHaveBeenCalledTimes(1),
    );
  });
});
