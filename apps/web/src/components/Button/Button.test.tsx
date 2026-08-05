import { cleanup, render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/Button/Button";
import { DiamondIcon } from "@/components/icons/diamond";

afterEach(() => {
  cleanup();
});

describe("Button", () => {
  it("renders its label", () => {
    render(<Button type="button">Subscribe</Button>);
    expect(
      screen.getByRole("button", { name: "Subscribe" }),
    ).toBeInTheDocument();
  });

  it("renders optional left and right icons", () => {
    render(
      <Button
        type="button"
        leftIcon={<DiamondIcon />}
        rightIcon={<DiamondIcon />}
      >
        Save
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Save" });
    // eslint-disable-next-line testing-library/no-node-access -- decorative svgs are aria-hidden and have no role
    expect(control.querySelectorAll("svg")).toHaveLength(2);
  });

  it("merges button styles onto a single child when asChild", () => {
    render(
      <Button asChild variant="primary">
        <a href="https://example.com">Continue</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Continue" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link.className).toMatch(/inline-flex/);
  });

  it("merges icon-only styles and icon onto a single child when asChild", () => {
    render(
      <Button
        asChild
        variant="icon-primary"
        icon={<DiamondIcon />}
        srText="Profile"
      >
        <a href="https://example.com/profile">Profile</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Profile" });
    expect(link).toHaveAttribute("href", "https://example.com/profile");
    expect(link.className).toMatch(/inline-flex/);
    // eslint-disable-next-line testing-library/no-node-access -- decorative svg merged into slotted child
    expect(link.querySelector("svg")).toBeInTheDocument();
  });

  it("throws when asChild receives a non-element slotted child", () => {
    const onlySpy = vi.spyOn(React.Children, "only").mockReturnValue(
      // React.Children.only normally rejects this; the guard covers exotic callers.
      { foo: "bar" },
    );

    expect(() =>
      render(
        <Button asChild variant="primary">
          <span>ignored at runtime</span>
        </Button>,
      ),
    ).toThrow("Button with asChild expects a single React element child.");

    onlySpy.mockRestore();
  });

  it("merges left and right icons onto a slotted link when asChild", () => {
    render(
      <Button
        asChild
        variant="primary"
        leftIcon={<DiamondIcon />}
        rightIcon={<DiamondIcon />}
      >
        <a href="https://example.com/docs">Docs</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Docs" });
    // eslint-disable-next-line testing-library/no-node-access -- decorative svgs merged into slotted child
    expect(link.querySelectorAll("svg")).toHaveLength(2);
  });

  it("renders icon-secondary with screen-reader text", () => {
    render(
      <Button
        type="button"
        variant="icon-secondary"
        icon={<DiamondIcon />}
        srText="Search"
      />,
    );
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("renders native icon-only using children when icon prop is omitted", () => {
    render(
      <Button type="button" variant="icon-primary" srText="Star">
        <DiamondIcon />
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Star" });
    // eslint-disable-next-line testing-library/no-node-access -- decorative svg
    expect(control.querySelector("svg")).toBeInTheDocument();
  });

  it("applies secondary variant with left icon and small size", () => {
    render(
      <Button
        type="button"
        variant="secondary"
        size="sm"
        leftIcon={<DiamondIcon />}
      >
        Back
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Back" });
    expect(control.className).toMatch(/text-text-button-secondary/);
    expect(control.className).toMatch(
      /border-\[length:var\(--border-width-thin\)\]/,
    );
    expect(control.className).toMatch(/border-border-button-secondary-default/);
    // eslint-disable-next-line testing-library/no-node-access -- decorative svg
    expect(control.querySelector("svg")).toBeInTheDocument();
  });

  it("applies tertiary variant with left icon", () => {
    render(
      <Button type="button" variant="tertiary" leftIcon={<DiamondIcon />}>
        Skip
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Skip" });
    expect(control.className).toMatch(/text-text-button-tertiary/);
    expect(control.className).toMatch(
      /border-b-\[length:var\(--border-width-thin\)\]/,
    );
    expect(control.className).toMatch(
      /border-b-border-button-tertiary-default/,
    );
    expect(control.className).toMatch(
      /hover:border-b-border-button-tertiary-hover/,
    );
  });

  it("does not expose a browser-default focus outline", () => {
    render(<Button type="button">Focus me</Button>);
    const control = screen.getByRole("button", { name: "Focus me" });
    expect(control.className).toMatch(/outline-none/);
  });

  it("applies disabled icon colour to left icon wrapper via group-disabled", () => {
    render(
      <Button
        type="button"
        variant="primary"
        disabled
        leftIcon={<DiamondIcon />}
      >
        Save
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Save" });
    // eslint-disable-next-line testing-library/no-node-access -- icon wrapper is a decorative span with no role
    const iconWrapper = control.querySelector("span");
    expect(iconWrapper?.className).toMatch(/group-disabled:/);
  });

  it("applies primary-promotional variant classes", () => {
    render(
      <Button type="button" variant="promotional">
        Subscribe
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Subscribe" });
    expect(control.className).toMatch(/text-text-button-primary-promotional/);
  });

  it("renders icon-primary-promotional with screen-reader text", () => {
    render(
      <Button
        type="button"
        variant="icon-promotional"
        icon={<DiamondIcon />}
        srText="Donate"
      />,
    );
    expect(screen.getByRole("button", { name: "Donate" })).toBeInTheDocument();
  });

  it("renders icon-only variant with screen-reader text", () => {
    render(
      <Button
        type="button"
        variant="icon-primary"
        icon={<DiamondIcon />}
        srText="Menu"
      />,
    );
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
  });

  it("invokes onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button type="button" onClick={onClick}>
        Go
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not invoke onClick when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button type="button" disabled onClick={onClick}>
        Go
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("activates with Enter when focused", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button type="button" onClick={onClick}>
        Go
      </Button>,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("activates with Space when focused", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button type="button" onClick={onClick}>
        Go
      </Button>,
    );
    await user.tab();
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
