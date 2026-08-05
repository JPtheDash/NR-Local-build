import { render, screen, within } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Tabs } from "@/components/Tabs/Tabs";
import type { TabItem } from "@/components/Tabs/Tabs";

const defaultItems: readonly TabItem[] = [
  { value: "tab-1", label: "Tab One", content: "Panel one" },
  { value: "tab-2", label: "Tab Two", content: "Panel two" },
  { value: "tab-3", label: "Tab Three", content: "Panel three" },
];

const labelOnlyItems: readonly TabItem[] = [
  { value: "tab-1", label: "Tab One" },
  { value: "tab-2", label: "Tab Two" },
];

const rectangularItems: readonly TabItem[] = [
  {
    value: "tab-1",
    label: "The Editors",
    content: "Panel one",
    image: "/placeholder-thumbnail.svg",
  },
  { value: "tab-2", label: "Political Beats", content: "Panel two" },
];

const itemsWithIcons: readonly TabItem[] = [
  {
    value: "tab-1",
    label: "Tab One",
    content: "Panel one",
    iconBefore: <span data-testid="icon-before">B</span>,
    iconAfter: <span data-testid="icon-after">A</span>,
  },
  { value: "tab-2", label: "Tab Two", content: "Panel two" },
];

describe("Tabs", () => {
  it("renders a tablist with tabs", () => {
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
  });

  it("labels the tablist when listLabel is provided", () => {
    render(
      <Tabs
        defaultValue="tab-1"
        items={defaultItems}
        listLabel="Feed sections"
        variant="underline"
      />,
    );
    expect(
      screen.getByRole("tablist", { name: "Feed sections" }),
    ).toBeInTheDocument();
  });

  it("marks the default tab as selected", () => {
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);
    expect(screen.getByRole("tab", { name: "Tab One" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "Tab Two" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
  });

  it("shows the panel for the selected tab", () => {
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel one");
    expect(screen.queryByText("Panel two")).not.toBeInTheDocument();
  });

  it("updates selection when a tab is clicked", async () => {
    const user = userEvent.setup();
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);

    await user.click(screen.getByRole("tab", { name: "Tab Two" }));

    expect(screen.getByRole("tab", { name: "Tab Two" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel two");
  });

  it("calls onValueChange when selection changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Tabs
        defaultValue="tab-1"
        items={defaultItems}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("tab", { name: "Tab Three" }));

    expect(onValueChange).toHaveBeenCalledWith("tab-3");
  });

  it("renders optional icons when provided on a tab item", () => {
    render(<Tabs defaultValue="tab-1" items={itemsWithIcons} />);
    expect(screen.getByTestId("icon-before")).toBeInTheDocument();
    expect(screen.getByTestId("icon-after")).toBeInTheDocument();
  });

  it("renders icons on inactive tab when another tab is selected", () => {
    render(<Tabs defaultValue="tab-2" items={itemsWithIcons} />);
    const inactive = screen.getByRole("tab", {
      name: /tab one/i,
      selected: false,
    });
    expect(within(inactive).getByTestId("icon-before")).toBeInTheDocument();
  });

  it("omits icon slots when not provided on a tab item", () => {
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);
    expect(screen.queryByTestId("icon-before")).not.toBeInTheDocument();
    expect(screen.queryByTestId("icon-after")).not.toBeInTheDocument();
  });

  it("renders tablist without panels when items have no content", () => {
    render(<Tabs defaultValue="tab-1" items={labelOnlyItems} />);
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.queryByRole("tabpanel")).not.toBeInTheDocument();
  });

  it("moves focus with arrow keys without changing selection until activation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Tabs
        defaultValue="tab-1"
        items={defaultItems}
        onValueChange={onValueChange}
      />,
    );

    const firstTab = screen.getByRole("tab", { name: "Tab One" });
    firstTab.focus();

    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Tab Two" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Tab One" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("activates the focused tab on Enter", async () => {
    const user = userEvent.setup();
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);

    const firstTab = screen.getByRole("tab", { name: "Tab One" });
    firstTab.focus();

    await user.keyboard("{ArrowRight}");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("tab", { name: "Tab Two" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel two");
  });

  it("activates the focused tab on Space", async () => {
    const user = userEvent.setup();
    render(<Tabs defaultValue="tab-1" items={defaultItems} />);

    const firstTab = screen.getByRole("tab", { name: "Tab One" });
    firstTab.focus();

    await user.keyboard("{ArrowRight}");
    await user.keyboard(" ");

    expect(screen.getByRole("tab", { name: "Tab Two" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("renders a thumbnail image for a rectangular tab item that provides one", () => {
    render(
      <Tabs
        defaultValue="tab-1"
        items={rectangularItems}
        variant="rectangular"
      />,
    );
    const tab = screen.getByRole("tab", { name: "The Editors" });
    expect(within(tab).getByRole("presentation")).toBeInTheDocument();
  });

  it("omits the thumbnail for a rectangular tab item without an image", () => {
    render(
      <Tabs
        defaultValue="tab-1"
        items={rectangularItems}
        variant="rectangular"
      />,
    );
    const tab = screen.getByRole("tab", { name: "Political Beats" });
    expect(within(tab).queryByRole("presentation")).not.toBeInTheDocument();
  });

  it("moves focus to the first tab on Home", async () => {
    const user = userEvent.setup();
    render(<Tabs defaultValue="tab-3" items={defaultItems} />);

    screen.getByRole("tab", { name: "Tab Three" }).focus();
    await user.keyboard("{End}");
    await user.keyboard("{Home}");

    expect(screen.getByRole("tab", { name: "Tab One" })).toHaveFocus();
  });
});
