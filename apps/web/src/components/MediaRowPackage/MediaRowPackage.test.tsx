import { describe, expect, it } from "vitest";

import { MediaRowPackage } from "@/components/MediaRowPackage/MediaRowPackage";
import { mockEpisodes } from "@/components/VideoFirstContentPackage/VideoFirstContentPackage.mocks";
import { render, screen } from "@/lib/test/test-utils";

describe("MediaRowPackage", () => {
  it("renders the section label and the episode cards", () => {
    render(
      <MediaRowPackage episodes={mockEpisodes} label="More from Charlie" />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "More from Charlie" }),
    ).toBeInTheDocument();
    const firstEpisodeLinks = screen.getAllByRole("link", {
      name: mockEpisodes[0]?.title,
    });
    expect(firstEpisodeLinks.length).toBeGreaterThan(0);
  });

  it("renders nothing without episodes", () => {
    render(<MediaRowPackage episodes={[]} label="More from Charlie" />);
    expect(
      screen.queryByTestId("media-row-package-root"),
    ).not.toBeInTheDocument();
  });

  it("links View All when a destination is provided and hides it otherwise", () => {
    const { rerender } = render(
      <MediaRowPackage
        episodes={mockEpisodes}
        label="More from Charlie"
        viewAllHref="/podcasts/the-charles-c-w-cooke-podcast"
      />,
    );
    expect(screen.getByRole("link", { name: "View All" })).toHaveAttribute(
      "href",
      "/podcasts/the-charles-c-w-cooke-podcast",
    );

    rerender(
      <MediaRowPackage episodes={mockEpisodes} label="More from Charlie" />,
    );
    expect(
      screen.queryByRole("link", { name: "View All" }),
    ).not.toBeInTheDocument();
  });
});
