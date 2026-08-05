import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { MagazineGroup } from "./MagazineGroup";
import type { MagazineIssue } from "./MagazineGroup";

const magazineIssue = {
  title: "April 2026",
  slug: "april-2026",
  coverImage: {
    alt: "April 2026 issue cover",
    image: {
      _type: "image",
      asset: {
        _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
        _type: "reference",
      },
      hotspot: null,
      crop: null,
      dimensions: null,
      lqip: null,
    },
  },
} satisfies MagazineIssue;

describe("MagazineGroup", () => {
  it("renders the heading, issue title, and view-the-issue link", async () => {
    render(await MagazineGroup({ magazineIssue }));

    expect(
      screen.getByRole("heading", { level: 2, name: "In This Issue" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "April 2026" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View the Issue" }),
    ).toHaveAttribute("href", "/magazine/april-2026");
  });

  it("renders nothing without a cover image", async () => {
    const { container } = render(
      await MagazineGroup({
        magazineIssue: { ...magazineIssue, coverImage: null },
      }),
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing without an issue title", async () => {
    const { container } = render(
      await MagazineGroup({ magazineIssue: { ...magazineIssue, title: null } }),
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing without a slug", async () => {
    const { container } = render(
      await MagazineGroup({
        magazineIssue: { ...magazineIssue, slug: null },
      }),
    );

    expect(container).toBeEmptyDOMElement();
  });
});
