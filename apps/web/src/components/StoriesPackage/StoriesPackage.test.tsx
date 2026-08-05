import { describe, expect, it } from "vitest";

import { StoriesPackage } from "@/components/StoriesPackage/StoriesPackage";
import { render, screen } from "@/lib/test/test-utils";

describe("StoriesPackage", () => {
  it("renders the listing it is given alongside the ad rail", () => {
    render(
      <StoriesPackage data-testid="stories-package-root">
        <p>Listing goes here</p>
      </StoriesPackage>,
    );

    expect(screen.getByText("Listing goes here")).toBeInTheDocument();
    expect(screen.getByTestId("stories-package-root")).toBeInTheDocument();
    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });

  it("adds the newsletter to the rail when the subject has one", () => {
    render(
      <StoriesPackage
        newsletter={{
          title: "Bench Memos",
          frequencyLabel: "Weekly",
          image: { src: "/newsletter-cover.jpg" },
        }}
      >
        <p>Listing goes here</p>
      </StoriesPackage>,
    );

    expect(screen.getAllByText("Bench Memos").length).toBeGreaterThan(0);
  });

  it("omits the newsletter when the subject has none", () => {
    render(
      <StoriesPackage>
        <p>Listing goes here</p>
      </StoriesPackage>,
    );

    expect(screen.queryByText("Bench Memos")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("ad-placeholder")).toHaveLength(2);
  });
});
