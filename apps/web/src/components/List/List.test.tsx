import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { List } from "@/components/List/List";

const items = ["First item", "Second item", "Third item"];

describe("List", () => {
  it("renders a list with an item per entry", () => {
    render(<List items={items} />);
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("renders each item's text content", () => {
    render(<List items={items} />);
    expect(screen.getByText("First item")).toBeInTheDocument();
    expect(screen.getByText("Second item")).toBeInTheDocument();
    expect(screen.getByText("Third item")).toBeInTheDocument();
  });

  it("renders a ul for the check variant", () => {
    render(<List items={items} variant="check" />);
    expect(screen.getByRole("list").tagName).toBe("UL");
  });

  it("renders a ul for the unordered variant", () => {
    render(<List items={items} variant="unordered" />);
    expect(screen.getByRole("list").tagName).toBe("UL");
  });

  it("renders an ol for the ordered variant", () => {
    render(<List items={items} variant="ordered" />);
    expect(screen.getByRole("list").tagName).toBe("OL");
  });

  it("renders zero-padded ordinal markers for the ordered variant", () => {
    render(<List items={items} variant="ordered" />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
  });
});
