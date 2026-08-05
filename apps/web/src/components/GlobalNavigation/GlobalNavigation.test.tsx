import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";

import { render, screen, waitFor, within } from "@/lib/test/test-utils";
import { clerkMockState, resetClerkMockState } from "@/lib/test/clerk-mock";

import {
  sampleGlobalNavigationFixture,
  sampleGlobalNavigationFixtureData,
} from "@/components/GlobalNavigation/GlobalNavigation.mocks";
import { GlobalNavigationClient } from "@/components/GlobalNavigation/GlobalNavigationClient";
import type { GlobalNavigationProps } from "@/components/GlobalNavigation/GlobalNavigation.types";
import { GlobalNavigationDesktopHeader } from "@/components/GlobalNavigation/GlobalNavigationDesktopHeader";

afterEach(() => {
  resetClerkMockState();
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    value: 0,
    writable: true,
  });
});

const emptyExpandedMenu: GlobalNavigationProps["expandedMenu"] = {
  columns: [],
};

const emptyProps: GlobalNavigationProps = {
  primaryMenu: [],
  utilityMenu: [],
  expandedMenu: emptyExpandedMenu,
};

describe("GlobalNavigation", () => {
  it("renders a banner landmark with utility and primary navigation regions", () => {
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Utility navigation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
  });

  it("omits primary navigation when no primary links are configured", () => {
    render(<GlobalNavigationClient {...emptyProps} />);

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
  });

  it("shows Browse all sections when expanded menu exists without primary links", () => {
    render(
      <GlobalNavigationClient
        {...emptyProps}
        expandedMenu={sampleGlobalNavigationFixtureData.expandedMenu}
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Browse all sections" }),
    ).toBeInTheDocument();
  });

  it("always renders Sign in and Cart on desktop trailing cluster", () => {
    render(<GlobalNavigationClient {...emptyProps} />);

    expect(
      screen.getAllByRole("button", { name: "Sign in" }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("link", { name: "Go to cart" })[0],
    ).toHaveAttribute("href", "/cart");
  });

  it("renders Subscribe and Donate as links on desktop", () => {
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    expect(screen.getByRole("link", { name: "Subscribe" })).toHaveAttribute(
      "href",
      "/subscribe",
    );
    expect(screen.getByRole("link", { name: "Donate" })).toHaveAttribute(
      "href",
      "/donate",
    );
  });

  it("renders signed-in non-subscriber header (greeting, cart link, CTAs)", () => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      firstName: "Josh",
      primaryEmailAddress: null,
    };

    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        isSubscriber={false}
      />,
    );

    expect(
      screen.getAllByRole("link", { name: "Hi, Josh" }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("link", { name: "Go to cart" }).length,
    ).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Subscribe" })).toHaveAttribute(
      "href",
      "/subscribe",
    );
    expect(screen.getByRole("link", { name: "Donate" })).toHaveAttribute(
      "href",
      "/donate",
    );
  });

  it("renders signed-in subscriber Donate as a red primary link and hides Subscribe", () => {
    clerkMockState.isSignedIn = true;
    clerkMockState.user = {
      firstName: "Alex",
      primaryEmailAddress: null,
    };

    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        isSubscriber
      />,
    );

    expect(
      screen.queryByRole("link", { name: "Subscribe" }),
    ).not.toBeInTheDocument();
    const donateLink = screen.getByRole("link", { name: "Donate" });
    expect(donateLink).toHaveClass("bg-bg-button-primary-promotional-default");
  });

  it("renders supplied utility links on desktop", () => {
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    const desktopUtility = screen.getByRole("navigation", {
      name: "Utility navigation",
    });
    expect(
      within(desktopUtility).getByRole("link", { name: "Latest" }),
    ).toHaveAttribute("href", "/latest");
  });

  it("renders primary section labels in the desktop primary nav", () => {
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    const desktopPrimary = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    expect(
      within(desktopPrimary).getByRole("button", {
        name: "Politics & Government",
      }),
    ).toBeInTheDocument();
  });

  it("collapses the desktop header from default to scroll band after window scroll", async () => {
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();

    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 100,
      writable: true,
    });
    window.dispatchEvent(new Event("scroll"));
    await waitFor(
      () => {
        expect(
          screen.queryByRole("navigation", { name: "Primary navigation" }),
        ).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    const banner = screen.getByRole("banner");
    expect(
      within(banner).getAllByRole("button", { name: "Account" }).length,
    ).toBeGreaterThan(0);
  });

  it("hides the primary navigation row when expanded menu is initially open", () => {
    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        initialSectionsMenuOpen
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("search")).toBeInTheDocument();
  });

  it("hides the primary navigation row when Browse all sections button is clicked", async () => {
    const user = userEvent.setup();
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();

    const sectionsButton = screen.getByRole("button", {
      name: /browse all sections/i,
    });
    expect(sectionsButton).toHaveAttribute("aria-expanded", "false");
    await user.click(sectionsButton);

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
  });

  it("restores the primary navigation row when Escape is pressed while sections menu is open", async () => {
    const user = userEvent.setup();
    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        initialSectionsMenuOpen
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
  });

  it("opens the primary dropdown panel when a section label is clicked", async () => {
    const user = userEvent.setup();
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    const politicsButton = screen.getByRole("button", {
      name: "Politics & Government",
    });
    expect(politicsButton).toHaveAttribute("aria-expanded", "false");
    await user.click(politicsButton);

    expect(politicsButton).toHaveAttribute("aria-expanded", "true");
    const desktopPrimary = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    expect(
      within(desktopPrimary).getByRole("link", { name: "Domestic Policy" }),
    ).toBeInTheDocument();
  });

  it("shows the expanded menu search field when browse all sections is open", () => {
    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        initialSectionsMenuOpen
      />,
    );

    expect(screen.getByRole("search")).toBeInTheDocument();
  });

  it("can start with the mobile menu open", () => {
    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        initialMobileMenuOpen
      />,
    );

    const toggle = screen.getByRole("button", { name: "Close main menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("search")).toBeInTheDocument();
  });
});

const navigationHeaderBaseProps = {
  utilityMenu: sampleGlobalNavigationFixtureData.utilityMenu,
  primaryMenu: sampleGlobalNavigationFixtureData.primaryMenu ?? [],
  ctaLinks: sampleGlobalNavigationFixtureData.ctaLinks ?? [],
  isSubscriber: false,
  cartHref: "/cart",
  currentPath: "/",
  showAuthLinks: true,
  hasExpandedMenu: true,
  openPrimaryDropdownLabel: null,
  sectionsMenuOpen: false,
  searchPath: "/search",
  searchSuggestions: [],
  primaryNavRef: createRef<HTMLElement>(),
  sectionsButtonRef: createRef<HTMLButtonElement>(),
  onToggleSectionsMenu: () => {},
  onTogglePrimaryDropdown: () => {},
  onClosePrimaryDropdown: () => {},
  onCloseSectionsMenu: () => {},
};

describe("GlobalNavigationDesktopHeader", () => {
  it("renders utility and primary navigation when sections menu is closed", () => {
    render(<GlobalNavigationDesktopHeader {...navigationHeaderBaseProps} />);

    expect(
      screen.getByRole("navigation", { name: "Utility navigation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Browse all sections" }),
    ).toBeInTheDocument();
  });

  it("swaps primary navigation for expanded menu header when sections menu is open", () => {
    render(
      <GlobalNavigationDesktopHeader
        {...navigationHeaderBaseProps}
        sectionsMenuOpen
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Close browse all sections" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("search")).toBeInTheDocument();
  });

  it("renders Browse all sections without primary navigation when expanded menu exists", () => {
    render(
      <GlobalNavigationDesktopHeader
        {...navigationHeaderBaseProps}
        primaryMenu={[]}
      />,
    );

    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Browse all sections" }),
    ).toBeInTheDocument();
  });
});

describe("GlobalNavigation mobile shell", () => {
  it("renders topics as links and About Us as a section heading in the mobile panel", () => {
    render(
      <GlobalNavigationClient
        {...sampleGlobalNavigationFixture}
        initialMobileMenuOpen
      />,
    );

    const mobilePanel = screen.getByRole("region", { name: "Main menu" });

    expect(
      within(mobilePanel).getByRole("link", { name: "Politics & Government" }),
    ).toHaveAttribute("href", "/politics-government");
    expect(
      within(mobilePanel).queryByRole("button", {
        name: "Politics & Government",
      }),
    ).not.toBeInTheDocument();
    expect(
      within(mobilePanel).getByRole("heading", { name: "About Us" }),
    ).toBeInTheDocument();
    expect(
      within(mobilePanel).getByRole("link", { name: "Magazine" }),
    ).toBeInTheDocument();
    expect(
      within(mobilePanel).queryByRole("navigation", {
        name: "Primary navigation",
      }),
    ).not.toBeInTheDocument();
  });

  it("discloses the mobile panel and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<GlobalNavigationClient {...sampleGlobalNavigationFixture} />);

    const toggle = screen.getByRole("button", { name: "Open main menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });
});
