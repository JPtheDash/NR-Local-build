import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Byline } from "@/components/ui/byline/byline";
import type { BylineAuthor } from "@/components/ui/byline/byline";

const janeDoe: BylineAuthor = {
  _id: "jane-doe",
  name: "Jane Doe",
  href: "/author/jane-doe",
};

const johnSmith: BylineAuthor = {
  _id: "john-smith",
  name: "John Smith",
  href: "/author/john-smith",
};

const alexLee: BylineAuthor = {
  _id: "alex-lee",
  name: "Alex Lee",
  href: "/author/alex-lee",
};

const maliaMarks: BylineAuthor = {
  _id: "malia-marks",
  name: "Malia Marks",
  href: "/author/malia-marks",
};

describe("Byline", () => {
  it("renders intro text and a linked author name", () => {
    render(<Byline intro="by" authors={[janeDoe]} />);
    expect(screen.getByText("by", { exact: true })).toHaveClass(
      "body-xs-regular-italic",
    );
    const link = screen.getByRole("link", { name: "Jane Doe" });
    expect(link).toHaveAttribute("href", "/author/jane-doe");
    expect(link.closest("p")).toHaveClass("label-sm-regular");
  });

  it("renders the byline as inline text rather than flex columns", () => {
    render(<Byline intro="by" authors={[janeDoe, johnSmith]} />);
    const paragraph = screen
      .getByRole("link", { name: "Jane Doe" })
      .closest("p");
    expect(paragraph).not.toHaveClass("flex");
    expect(paragraph?.textContent).toBe("by Jane Doe and John Smith");
  });

  // NR-234: the intro and the names use different font families, so they only
  // share a baseline while both are inline boxes in the same line box. Any
  // wrapper element or flex class between them reintroduces the misalignment.
  it("keeps the intro inline so it shares the author baseline", () => {
    render(<Byline intro="Written & Narrated by" authors={[janeDoe]} />);
    const intro = screen.getByText("Written & Narrated by");
    const paragraph = screen
      .getByRole("link", { name: "Jane Doe" })
      .closest("p");
    expect(intro.parentElement).toBe(paragraph);
    expect(intro.parentElement).not.toHaveClass("flex");
  });

  it("renders an author without an href as plain text", () => {
    render(
      <Byline
        intro="by"
        authors={[{ _id: "no-page", name: "Wire Service" }]}
      />,
    );
    expect(screen.getByText("Wire Service")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders caller-provided intro text", () => {
    render(<Byline intro="Written & Narrated by" authors={[janeDoe]} />);
    expect(screen.getByText("Written & Narrated by")).toBeInTheDocument();
  });

  it("joins two authors with a spaced and", () => {
    const { container } = render(
      <Byline intro="by" authors={[janeDoe, johnSmith]} />,
    );
    expect(screen.getByRole("link", { name: "Jane Doe" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "John Smith" }),
    ).toBeInTheDocument();
    expect(container.textContent).toBe("by Jane Doe and John Smith");
  });

  it("joins three authors with commas and a final and", () => {
    const { container } = render(
      <Byline intro="Written by" authors={[janeDoe, johnSmith, alexLee]} />,
    );
    expect(container.textContent).toBe(
      "Written by Jane Doe, John Smith and Alex Lee",
    );
  });

  it("joins four authors without inserting stray characters", () => {
    const { container } = render(
      <Byline
        intro="by"
        authors={[janeDoe, johnSmith, alexLee, maliaMarks]}
        renderLinks={false}
      />,
    );
    expect(container.textContent).toBe(
      "by Jane Doe, John Smith, Alex Lee and Malia Marks",
    );
  });

  it("renders without intro when intro is not provided", () => {
    const { container } = render(<Byline authors={[janeDoe, johnSmith]} />);
    expect(screen.getByRole("link", { name: "Jane Doe" })).toBeInTheDocument();
    expect(container.textContent).toBe("Jane Doe and John Smith");
  });

  it("renders nothing when authors is empty", () => {
    const { container } = render(<Byline intro="by" authors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("has correct displayName", () => {
    expect(Byline.displayName).toBe("Byline");
  });
});
