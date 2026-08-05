import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { TableOfContents } from "./table-of-contents";
import type { TableOfContentsLink } from "./table-of-contents-types";

const items: TableOfContentsLink[] = [
  { type: "leaf", label: "Key Takeaways", href: "#key-takeaways" },
  {
    type: "section",
    label: "Case Studies",
    href: "#case-studies",
    items: [
      { type: "leaf", label: "Georgia, 2020", href: "#georgia-2020" },
      { type: "leaf", label: "Arizona, 2022", href: "#arizona-2022" },
    ],
  },
];

describe("TableOfContents", () => {
  it("renders nothing when there are no items", () => {
    const { container } = render(
      <TableOfContents heading="Table of Contents" items={[]} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders a labelled nav with top-level and nested links", () => {
    render(<TableOfContents heading="Table of Contents" items={items} />);

    expect(
      screen.getByRole("navigation", { name: "Table of Contents" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Key Takeaways" })).toHaveAttribute(
      "href",
      "#key-takeaways",
    );
    expect(screen.getByRole("link", { name: "Georgia, 2020" })).toHaveAttribute(
      "href",
      "#georgia-2020",
    );
  });

  it("renders labels as plain text outside a nav when not linked", () => {
    render(
      <TableOfContents
        heading="Table of Contents"
        items={items}
        linked={false}
      />,
    );

    expect(screen.getByText("Key Takeaways")).toBeInTheDocument();
    expect(screen.getByText("Georgia, 2020")).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("collapses the body when the header is toggled", async () => {
    const user = userEvent.setup();
    render(<TableOfContents heading="Table of Contents" items={items} />);

    const trigger = screen.getByRole("button", { name: "Table of Contents" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: "Key Takeaways" }),
    ).not.toBeInTheDocument();
  });
});
