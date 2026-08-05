import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { TopicListContentPackage } from "@/components/TopicListContentPackage/TopicListContentPackage";
import {
  mockCardTitle,
  mockTopicListPackage,
} from "@/components/TopicListContentPackage/TopicListContentPackage.mocks";

const defaultProps = {
  ...mockTopicListPackage,
  topSpacing: false,
};

describe("TopicListContentPackage", () => {
  it("renders topic labels", () => {
    render(<TopicListContentPackage {...defaultProps} />);

    expect(
      screen.getAllByRole("heading", { level: 2, name: "Politics" }),
    ).toHaveLength(2);
    expect(
      screen.getAllByRole("heading", { level: 2, name: "Sports" }),
    ).toHaveLength(2);
  });

  it("links each topic section to its header with aria-labelledby", () => {
    render(<TopicListContentPackage {...defaultProps} />);

    const politicsHeadings = screen.getAllByRole("heading", {
      level: 2,
      name: "Politics",
    });

    for (const heading of politicsHeadings) {
      const topicSection = heading.closest("section");
      expect(topicSection).toHaveAttribute("aria-labelledby", heading.id);
    }
  });

  it("renders featured images only in desktop topic layouts", () => {
    render(<TopicListContentPackage {...defaultProps} />);

    const featuredImages = screen.getAllByRole("presentation");

    expect(featuredImages).toHaveLength(10);
    for (const image of featuredImages) {
      expect(image).toHaveAttribute("alt", "");
    }
  });

  it("renders article titles and bylines across topic blocks", () => {
    render(<TopicListContentPackage {...defaultProps} />);

    expect(screen.getAllByText(mockCardTitle).length).toBeGreaterThan(0);
    expect(screen.getAllByText("by", { exact: true }).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("First Last Name").length).toBeGreaterThan(0);
  });

  it("links article cards as a single interactive surface", () => {
    render(<TopicListContentPackage {...defaultProps} />);

    const politicsLinks = screen
      .getAllByRole("link")
      .filter((link) =>
        link.getAttribute("href")?.startsWith("/articles/topic-politics-0-"),
      );

    expect(politicsLinks.length).toBeGreaterThanOrEqual(4);
    for (const link of politicsLinks) {
      expect(link.closest('[data-testid="card-root"]')).toBeInTheDocument();
    }
  });

  it("uses grid-standard with primary background", () => {
    render(
      <TopicListContentPackage
        {...defaultProps}
        data-testid="topic-list-content-package"
      />,
    );

    expect(screen.getByTestId("topic-list-content-package")).toHaveClass(
      "grid-standard",
      "bg-bg-base-primary",
    );
  });

  it("secondary article lists expose 3 items to assistive technology", () => {
    render(<TopicListContentPackage {...defaultProps} />);

    const lists = screen.getAllByRole("list");
    for (const list of lists) {
      const items = within(list).getAllByRole("listitem");
      expect(items).toHaveLength(3);
    }
  });

  it("renders top and bottom spacers when topSpacing is enabled", () => {
    render(
      <TopicListContentPackage
        {...defaultProps}
        data-testid="topic-list-content-package"
        topSpacing
      />,
    );

    const packageSection = screen.getByTestId("topic-list-content-package");
    const spacers = packageSection.querySelectorAll(".h-16, .h-20");

    expect(spacers.length).toBeGreaterThanOrEqual(2);
  });
});
