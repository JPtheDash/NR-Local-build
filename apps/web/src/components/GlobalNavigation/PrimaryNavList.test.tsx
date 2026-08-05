import { fireEvent, render, screen } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  PrimaryNavList,
  NavAccordionSection,
} from "@/components/GlobalNavigation/PrimaryNavList";
import {
  primaryNavDropdownCloseDelayMs,
  primaryNavDropdownPanelVariants,
} from "@/components/GlobalNavigation/primary-nav-list-variants";

describe("PrimaryNavList", () => {
  it("renders horizontal items and triggers dropdown toggle", async () => {
    const user = userEvent.setup();
    const onTogglePrimaryDropdown = vi.fn();

    render(
      <PrimaryNavList
        items={[
          {
            label: "Politics & Government",
            sectionHref: "/politics-government",
            children: [
              { label: "Domestic Policy", href: "/politics/domestic" },
            ],
          },
          { label: "Latest", href: "/latest" },
        ]}
        onClosePrimaryDropdown={() => {}}
        onTogglePrimaryDropdown={onTogglePrimaryDropdown}
        openPrimaryDropdownLabel={null}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Politics & Government" }),
    );
    expect(onTogglePrimaryDropdown).toHaveBeenCalledWith(
      "Politics & Government",
    );
    expect(screen.getByRole("link", { name: "Latest" })).toHaveAttribute(
      "href",
      "/latest",
    );
  });

  it("start-aligns the dropdown when there is only one primary nav item", () => {
    render(
      <PrimaryNavList
        items={[
          {
            label: "Topics",
            sectionHref: "#",
            children: [{ label: "The Latest", href: "#" }],
          },
        ]}
        openPrimaryDropdownLabel="Topics"
        onClosePrimaryDropdown={() => {}}
        onTogglePrimaryDropdown={() => {}}
      />,
    );

    expect(screen.getByRole("link", { name: "The Latest" })).toBeVisible();
    expect(
      primaryNavDropdownPanelVariants({ dropdownAlign: "start" }),
    ).toContain("left-0");
  });

  it("keeps open dropdown links in the tab order", async () => {
    const user = userEvent.setup();

    render(
      <PrimaryNavList
        items={[
          {
            label: "Politics & Government",
            sectionHref: "/politics-government",
            children: [
              { label: "Domestic Policy", href: "/politics/domestic" },
            ],
          },
          { label: "Latest", href: "/latest" },
        ]}
        openPrimaryDropdownLabel="Politics & Government"
        onClosePrimaryDropdown={() => {}}
        onTogglePrimaryDropdown={() => {}}
      />,
    );

    const politicsTrigger = screen.getByRole("button", {
      name: "Politics & Government",
    });
    expect(politicsTrigger).toHaveAttribute("aria-expanded", "true");

    const sectionLink = screen.getByRole("link", {
      name: "Politics & Government",
    });
    const domesticPolicyLink = screen.getByRole("link", {
      name: "Domestic Policy",
    });

    expect(sectionLink).not.toHaveAttribute("tabindex", "-1");
    expect(domesticPolicyLink).not.toHaveAttribute("tabindex", "-1");

    politicsTrigger.focus();
    await user.tab();
    expect(sectionLink).toHaveFocus();

    await user.tab();
    expect(domesticPolicyLink).toHaveFocus();
  });

  it("right-aligns the dropdown panel for the last primary nav item", () => {
    render(
      <PrimaryNavList
        items={[
          {
            label: "Politics & Government",
            sectionHref: "/politics-government",
            children: [
              { label: "Domestic Policy", href: "/politics/domestic" },
            ],
          },
          {
            label: "Features",
            sectionHref: "/features",
            children: [{ label: "The Corner", href: "/corner" }],
          },
        ]}
        openPrimaryDropdownLabel="Features"
        onClosePrimaryDropdown={() => {}}
        onTogglePrimaryDropdown={() => {}}
      />,
    );

    expect(screen.getByRole("link", { name: "The Corner" })).toBeVisible();
    expect(primaryNavDropdownPanelVariants({ dropdownAlign: "end" })).toContain(
      "right-0",
    );
    expect(
      primaryNavDropdownPanelVariants({ dropdownAlign: "start" }),
    ).toContain("left-0");
    expect(
      primaryNavDropdownPanelVariants({ dropdownAlign: "end" }),
    ).not.toContain("left-0");
  });

  it("applies expanded navigation tokens to an open dropdown trigger", () => {
    render(
      <PrimaryNavList
        items={[
          {
            label: "Politics & Government",
            sectionHref: "/politics-government",
            children: [
              { label: "Domestic Policy", href: "/politics/domestic" },
            ],
          },
        ]}
        openPrimaryDropdownLabel="Politics & Government"
        onClosePrimaryDropdown={() => {}}
        onTogglePrimaryDropdown={() => {}}
      />,
    );

    const trigger = screen.getByRole("button", {
      name: "Politics & Government",
    });
    expect(trigger).toHaveClass("border-b-border-navigation-expanded");
    expect(trigger).toHaveClass("text-text-navigation-base-expanded");
  });

  describe("pointer leave close delay", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("closes an open dropdown after a delay when the pointer leaves the primary nav row", () => {
      const onClosePrimaryDropdown = vi.fn();

      render(
        <div>
          <PrimaryNavList
            items={[
              {
                label: "Politics & Government",
                sectionHref: "/politics-government",
                children: [
                  { label: "Domestic Policy", href: "/politics/domestic" },
                ],
              },
            ]}
            openPrimaryDropdownLabel="Politics & Government"
            onClosePrimaryDropdown={onClosePrimaryDropdown}
            onTogglePrimaryDropdown={() => {}}
          />
          <button type="button">Outside</button>
        </div>,
      );

      const navList = screen.getByRole("list");

      fireEvent.pointerLeave(navList, {
        relatedTarget: screen.getByRole("button", { name: "Outside" }),
      });

      expect(onClosePrimaryDropdown).not.toHaveBeenCalled();

      vi.advanceTimersByTime(primaryNavDropdownCloseDelayMs - 1);
      expect(onClosePrimaryDropdown).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1);
      expect(onClosePrimaryDropdown).toHaveBeenCalledTimes(1);
    });

    it("cancels a scheduled dropdown close when the pointer re-enters the primary nav row", () => {
      const onClosePrimaryDropdown = vi.fn();

      render(
        <div>
          <PrimaryNavList
            items={[
              {
                label: "Politics & Government",
                sectionHref: "/politics-government",
                children: [
                  { label: "Domestic Policy", href: "/politics/domestic" },
                ],
              },
            ]}
            openPrimaryDropdownLabel="Politics & Government"
            onClosePrimaryDropdown={onClosePrimaryDropdown}
            onTogglePrimaryDropdown={() => {}}
          />
          <button type="button">Outside</button>
        </div>,
      );

      const navList = screen.getByRole("list");

      fireEvent.pointerLeave(navList, {
        relatedTarget: screen.getByRole("button", { name: "Outside" }),
      });
      fireEvent.pointerEnter(navList);

      vi.advanceTimersByTime(primaryNavDropdownCloseDelayMs);
      expect(onClosePrimaryDropdown).not.toHaveBeenCalled();
    });
  });

  it("renders vertical primary navigation", () => {
    render(
      <PrimaryNavList
        items={[
          {
            label: "Politics & Government",
            sectionHref: "/politics-government",
            children: [
              { label: "Domestic Policy", href: "/politics/domestic" },
            ],
          },
          { label: "Latest", href: "/latest" },
        ]}
        orientation="vertical"
      />,
    );

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Latest" })).toHaveAttribute(
      "href",
      "/latest",
    );
  });
});

describe("NavAccordionSection", () => {
  it("renders nested links when expanded", () => {
    render(
      <NavAccordionSection
        defaultOpen
        label="Politics & Government"
        links={[{ label: "Domestic Policy", href: "/politics/domestic" }]}
        sectionHref="/politics-government"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Politics & Government" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      "/politics-government",
    );
    expect(
      screen.getByRole("link", { name: "Domestic Policy" }),
    ).toHaveAttribute("href", "/politics/domestic");
  });

  it("renders single-link variant with section href", () => {
    render(
      <NavAccordionSection label="Latest" links={[]} sectionHref="/latest" />,
    );

    expect(screen.getByRole("link", { name: "Latest" })).toHaveAttribute(
      "href",
      "/latest",
    );
  });
});
