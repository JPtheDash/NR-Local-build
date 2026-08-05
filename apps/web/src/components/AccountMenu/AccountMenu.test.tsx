import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { AccountMenu } from "@/components/AccountMenu/AccountMenu";
import { AccountProvider } from "@/components/AccountProvider/AccountProvider";
import type { UserSubscription } from "@/lib/account/subscription";
import { clerkMockState } from "@/lib/test/clerk-mock";
import { setNavigationMockPathname } from "@/lib/test/navigation-mock";
import { render, screen } from "@/lib/test/test-utils";

const mockSubscription: UserSubscription = {
  planName: "Digital + Print",
  status: "active",
  statusLabel: "Active",
  renewalDate: "March 14, 2026",
  startDate: new Date("2021-03-01T00:00:00.000Z"),
  priceLabel: "$199 / year",
  benefits: [],
  planCode: "nr-print-annual",
  billingAddress: null,
  paymentMethod: null,
};

const menuLabels = [
  "Account Summary",
  "Saved Articles",
  "Manage Profile",
  "Manage Subscription",
  "Manage Personalization",
  "Give a Gift",
  "Report Missing Issue",
  "FAQ",
  "Contact Customer Service",
] as const;

function renderAccountMenu({
  subscription = mockSubscription,
  defaultExpanded = true,
}: Readonly<{
  subscription?: UserSubscription | null;
  defaultExpanded?: boolean;
}> = {}) {
  return render(
    <AccountProvider
      initialPromoBanner={null}
      initialSubscription={subscription}
    >
      <AccountMenu defaultExpanded={defaultExpanded} />
    </AccountProvider>,
  );
}

describe("AccountMenu", () => {
  beforeEach(() => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      firstName: "Margaret",
      lastName: "Chen",
      primaryEmailAddress: null,
    };
  });

  it("renders the user name, initials, subscription badge, and member since date", () => {
    renderAccountMenu();

    expect(screen.getByText("Margaret Chen")).toBeInTheDocument();
    expect(screen.getByText("MC")).toBeInTheDocument();
    expect(screen.getByText("Digital + Print")).toBeInTheDocument();
    expect(screen.getByText("Member since March 2021")).toBeInTheDocument();
  });

  it("does not render the subscription badge or member since date when there is no subscription", () => {
    renderAccountMenu({ subscription: null });

    expect(screen.queryByText("Digital + Print")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Member since March 2021"),
    ).not.toBeInTheDocument();
  });

  it("renders menu items in order and the log out button", () => {
    renderAccountMenu();

    const items = menuLabels.map((label) =>
      screen.getByRole("link", { name: label }),
    );

    expect(items).toHaveLength(menuLabels.length);
    for (const [index, label] of menuLabels.entries()) {
      expect(items[index]).toHaveAccessibleName(label);
    }
    expect(screen.getByRole("link", { name: "Log Out" })).toBeInTheDocument();
  });

  it("links each menu item to its href", () => {
    renderAccountMenu();

    expect(
      screen.getByRole("link", { name: "Saved Articles" }),
    ).toHaveAttribute("href", "/account/saved");
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute(
      "href",
      "/frequently-asked-questions",
    );
  });

  it("marks the menu item matching the current pathname as active", () => {
    setNavigationMockPathname("/account/saved");
    renderAccountMenu();

    expect(
      screen.getByRole("link", { name: "Saved Articles" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "Account Summary" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("marks Manage Subscription active on its nested cancel sub-route, and not Account Summary", () => {
    setNavigationMockPathname("/account/subscription/cancel");
    renderAccountMenu();

    expect(
      screen.getByRole("link", { name: "Manage Subscription" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "Account Summary" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("links Log Out to /logout", () => {
    renderAccountMenu();

    expect(screen.getByRole("link", { name: "Log Out" })).toHaveAttribute(
      "href",
      "/logout",
    );
  });

  it("toggles the menu open and closed on mobile", async () => {
    const user = userEvent.setup();
    renderAccountMenu({ defaultExpanded: false });

    const openToggle = screen.getByRole("button", {
      name: "Open account menu",
    });
    expect(openToggle).toHaveAttribute("aria-expanded", "false");

    await user.click(openToggle);

    const closeToggle = screen.getByRole("button", {
      name: "Close account menu",
    });
    expect(closeToggle).toHaveAttribute("aria-expanded", "true");

    await user.click(closeToggle);

    expect(
      screen.getByRole("button", { name: "Open account menu" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("has correct displayName", () => {
    expect(AccountMenu.displayName).toBe("AccountMenu");
  });
});
