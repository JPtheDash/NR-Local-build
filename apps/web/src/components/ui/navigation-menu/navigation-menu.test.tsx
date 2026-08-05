import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import {
  NavMenuItem,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuNavList,
} from "./navigation-menu";

function NavMenuItemFixture({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <NavigationMenuNavList ariaLabel="Test">
      <NavigationMenuItem>{children}</NavigationMenuItem>
    </NavigationMenuNavList>
  );
}

describe("NavigationMenu", () => {
  it("renders a navigation menu link", () => {
    render(
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink href="/latest">Latest</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    );

    expect(screen.getByRole("link", { name: "Latest" })).toHaveAttribute(
      "href",
      "/latest",
    );
  });
});

describe("NavMenuItem", () => {
  it("renders a link when href is provided", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem href="/latest" label="Latest" />
      </NavMenuItemFixture>,
    );
    expect(screen.getByRole("link", { name: "Latest" })).toHaveAttribute(
      "href",
      "/latest",
    );
  });

  it("renders a trigger with chevron when href is omitted", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem label="Politics" withChevron />
      </NavMenuItemFixture>,
    );
    expect(
      screen.getByRole("button", { name: "Politics" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("keeps a stable border box in default dropdown state", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem label="Politics" withChevron />
      </NavMenuItemFixture>,
    );
    const trigger = screen.getByRole("button", { name: "Politics" });
    expect(trigger).toHaveClass("border-b");
    expect(trigger).toHaveClass("rounded-base");
    expect(trigger).toHaveClass("border-border-navigation-default");
    expect(trigger).toHaveClass("hover:border-b-border-navigation-hover");
    expect(trigger).not.toHaveClass("hover:border-0");
  });

  it("uses chevron up icon when expanded", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem isExpanded label="Politics" withChevron />
      </NavMenuItemFixture>,
    );
    expect(
      screen.getByRole("button", { name: "Politics" }),
    ).toBeInTheDocument();
  });

  it("applies selected navigation tokens to dropdown trigger", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem ariaCurrentPage label="Politics" withChevron />
      </NavMenuItemFixture>,
    );
    const trigger = screen.getByRole("button", { name: "Politics" });
    expect(trigger).toHaveClass("border-b-border-navigation-selected");
    expect(trigger).toHaveClass("text-text-navigation-base-selected");
  });

  it("applies expanded navigation tokens to dropdown trigger", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem isExpanded label="Politics" withChevron />
      </NavMenuItemFixture>,
    );
    const trigger = screen.getByRole("button", { name: "Politics" });
    expect(trigger).toHaveClass("border-b-border-navigation-expanded");
    expect(trigger).toHaveClass("text-text-navigation-base-expanded");
  });

  it("renders link variant with sm-md-weight typography", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem
          href="/latest"
          label="Latest"
          size="sm-md-weight"
          variant="link"
        />
      </NavMenuItemFixture>,
    );
    expect(screen.getByRole("link", { name: "Latest" })).toHaveClass(
      "body-xs-medium",
    );
  });

  it("renders dropdown variant with sm typography", () => {
    render(
      <NavMenuItemFixture>
        <NavMenuItem
          label="Politics"
          size="sm"
          variant="dropdown"
          withChevron
        />
      </NavMenuItemFixture>,
    );
    expect(screen.getByRole("button", { name: "Politics" })).toHaveClass(
      "body-xs-regular",
    );
  });
});
