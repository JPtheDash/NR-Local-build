import { render, screen, within } from "@/lib/test/test-utils";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { VideoFirstContentPackage } from "@/components/VideoFirstContentPackage/VideoFirstContentPackage";

import {
  createSeriesTab,
  mockEpisodes,
  mockTabs,
} from "./VideoFirstContentPackage.mocks";

const defaultProps = {
  label: "Explore Our Series",
  tabs: mockTabs,
  viewAllHref: "/podcasts",
};

describe("VideoFirstContentPackage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("plays the hero episode inline when the media frame is clicked", async () => {
    const user = userEvent.setup();
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();

    render(<VideoFirstContentPackage {...defaultProps} />);

    await user.click(
      screen.getByRole("button", { name: "Play video: Do We Have a Deal?" }),
    );

    expect(playSpy).toHaveBeenCalledOnce();
    expect(
      await screen.findByRole("button", { name: "Pause video" }),
    ).toBeInTheDocument();
  });

  it("renders a section labelled by the heading", () => {
    render(
      <VideoFirstContentPackage
        {...defaultProps}
        data-testid="video-first-package"
      />,
    );

    const section = screen.getByTestId("video-first-package");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Explore Our Series",
    });

    expect(section.tagName).toBe("SECTION");
    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders a tab per series", () => {
    render(<VideoFirstContentPackage {...defaultProps} />);

    expect(screen.getAllByRole("tab")).toHaveLength(mockTabs.length);
    expect(screen.getByRole("tab", { name: "All" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("renders the first tab's hero episode with watch CTAs", () => {
    render(<VideoFirstContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("heading", { level: 3, name: "Do We Have a Deal?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View full episode" }),
    ).toHaveAttribute("href", "/article/do-we-have-a-deal");
    expect(
      screen.getByRole("link", { name: "View all episodes" }),
    ).toHaveAttribute("href", "/podcasts/the-editors");
  });

  it("renders the episode list with a card per episode", () => {
    render(<VideoFirstContentPackage {...defaultProps} />);

    const list = screen.getByRole("list");
    const items = within(list).getAllByRole("listitem");

    expect(items).toHaveLength(mockEpisodes.length);
    // Each card renders a mobile row and a desktop media card variant.
    expect(
      within(list).getAllByRole("heading", {
        level: 3,
        name: "The Nonexistent Cease-Fire",
      }),
    ).toHaveLength(2);
  });

  it("caps the episode list at four cards", () => {
    const oversizedTab = createSeriesTab("oversized", "Oversized", {
      episodes: [
        ...mockEpisodes,
        {
          durationLabel: "2:00",
          eyebrow: "Politics & Policy",
          href: "/podcasts/extra-episode",
          id: "extra-episode",
          mediaType: "video",
          orientation: "horizontal",
          thumbnail: {
            alt: "Episode thumbnail",
            height: 185,
            src: "/avatar.jpg",
            width: 247,
          },
          title: "Extra Episode",
          videoSrc: "/media-card-video.mp4",
        },
      ],
    });

    render(
      <VideoFirstContentPackage {...defaultProps} tabs={[oversizedTab]} />,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.queryByText("Extra Episode")).not.toBeInTheDocument();
  });

  it("switches the visible series when a tab is activated", async () => {
    const user = userEvent.setup();
    render(<VideoFirstContentPackage {...defaultProps} />);

    await user.click(screen.getByRole("tab", { name: "The Editors" }));

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Latest from The Editors",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Do We Have a Deal?" }),
    ).not.toBeInTheDocument();
  });

  it("renders the view all link when provided", () => {
    render(<VideoFirstContentPackage {...defaultProps} />);

    expect(screen.getByRole("link", { name: "View All" })).toHaveAttribute(
      "href",
      "/podcasts",
    );
  });

  it("omits the view all link when no href is provided", () => {
    render(
      <VideoFirstContentPackage {...defaultProps} viewAllHref={undefined} />,
    );

    expect(
      screen.queryByRole("link", { name: "View All" }),
    ).not.toBeInTheDocument();
  });

  it("renders top spacers by default and omits them when disabled", () => {
    const { rerender } = render(<VideoFirstContentPackage {...defaultProps} />);

    expect(
      screen.getByTestId("video-first-package-top-spacer-mobile"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("video-first-package-top-spacer-desktop"),
    ).toBeInTheDocument();

    rerender(<VideoFirstContentPackage {...defaultProps} topSpacing={false} />);

    expect(
      screen.queryByTestId("video-first-package-top-spacer-mobile"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("video-first-package-top-spacer-desktop"),
    ).not.toBeInTheDocument();
  });

  it("renders nothing when there are no tabs", () => {
    render(
      <VideoFirstContentPackage
        {...defaultProps}
        data-testid="video-first-package"
        tabs={[]}
      />,
    );

    expect(screen.queryByTestId("video-first-package")).not.toBeInTheDocument();
  });

  it("exposes a displayName", () => {
    expect(VideoFirstContentPackage.displayName).toBe(
      "VideoFirstContentPackage",
    );
  });
});
