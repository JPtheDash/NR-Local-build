import userEvent from "@testing-library/user-event";
import useEmblaCarousel from "embla-carousel-react";
import { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthorContentPackage } from "@/components/AuthorContentPackage/AuthorContentPackage";
import { createAuthors } from "@/components/AuthorContentPackage/AuthorContentPackage.mocks";
import { authorTrackOffsetStyle } from "@/components/AuthorContentPackage/author-content-package-track-offset";
import { createMockEmblaApi } from "@/lib/test/embla-carousel-mock";
import { render, screen } from "@/lib/test/test-utils";

const fourAuthors = createAuthors(4);

// The component starts embla on the DOM-middle slide, so the mock mirrors it.
const middleSlideIndex = Math.floor((fourAuthors.length - 1) / 2);

let mockEmblaApi = createMockEmblaApi({
  slideCount: fourAuthors.length,
  startIndex: middleSlideIndex,
});

vi.mock("embla-carousel-react", () => ({
  default: vi.fn(() => [vi.fn(), mockEmblaApi]),
}));

const baseProps = {
  authors: fourAuthors,
  label: "our voices",
  searchPath: "/authors",
} as const;

describe("AuthorContentPackage", () => {
  beforeEach(() => {
    mockEmblaApi = createMockEmblaApi({
      slideCount: fourAuthors.length,
      startIndex: middleSlideIndex,
    });
    vi.clearAllMocks();
  });

  it("renders the package header label", () => {
    render(<AuthorContentPackage {...baseProps} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "our voices" }),
    ).toBeInTheDocument();
  });

  it("links the section to the package header with aria-labelledby", () => {
    render(
      <AuthorContentPackage {...baseProps} data-testid="author-package" />,
    );
    const section = screen.getByTestId("author-package");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "our voices",
    });
    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders an author card for each author with a demoted heading", () => {
    render(<AuthorContentPackage {...baseProps} />);
    expect(
      screen.getByRole("heading", { level: 3, name: "Caroline Downey" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Charles C. W. Cooke" }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId("author-list-card-root")).toHaveLength(4);
  });

  it("renders the search form pointing at the search path", () => {
    render(<AuthorContentPackage {...baseProps} />);
    const search = screen.getByRole("search");
    expect(search).toHaveAttribute("action", "/authors");
    expect(
      screen.getByPlaceholderText("Search our content creators"),
    ).toBeInTheDocument();
  });

  it("renders localized carousel controls with slide status", () => {
    render(<AuthorContentPackage {...baseProps} />);
    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "next slide" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1 of 4")).toBeInTheDocument();
  });

  it("advances the slide status when next is clicked", async () => {
    const user = userEvent.setup();
    render(<AuthorContentPackage {...baseProps} />);
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(screen.getByText("2 of 4")).toBeInTheDocument();
  });

  it("rotates the curated featured author to the centered starting slide", () => {
    render(<AuthorContentPackage {...baseProps} featuredAuthorIndex={2} />);
    expect(vi.mocked(useEmblaCarousel)).toHaveBeenCalledWith(
      expect.objectContaining({ align: "center", startIndex: 1 }),
    );
    const cards = screen.getAllByTestId("author-list-card-root");
    expect(cards[1]).toHaveTextContent("Rebeccah Heinrichs");
  });

  it("offsets the track on the server so the first paint matches embla", () => {
    expect(
      renderToStaticMarkup(<AuthorContentPackage {...baseProps} />),
    ).toContain(
      `margin-inline-start:${authorTrackOffsetStyle(fourAuthors.length).marginInlineStart}`,
    );
  });

  it("hands embla a start-aligned track when the slides overflow", () => {
    render(<AuthorContentPackage {...baseProps} />);
    expect(screen.getByRole("list")).toHaveStyle({ marginInlineStart: "" });
    expect(mockEmblaApi.reInit).toHaveBeenCalledWith();
  });

  it("centers the curated author statically when every card fits the viewport", () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: 2, trackFits: true });
    render(
      <AuthorContentPackage
        {...baseProps}
        authors={createAuthors(2)}
        featuredAuthorIndex={1}
      />,
    );
    expect(screen.getByRole("list")).toHaveStyle({
      marginInlineStart: authorTrackOffsetStyle(2).marginInlineStart,
    });
    expect(mockEmblaApi.reInit).toHaveBeenCalledWith({ active: false });
    const cards = screen.getAllByTestId("author-list-card-root");
    expect(cards[0]).toHaveTextContent("Charles C. W. Cooke");
    expect(cards[0]).toHaveClass("md:z-10");
    expect(cards[1]).not.toHaveClass("md:z-10");
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
  });

  it("rotates the static row through the authors with the paging controls", async () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: 2, trackFits: true });
    const user = userEvent.setup();
    render(
      <AuthorContentPackage
        {...baseProps}
        authors={createAuthors(2)}
        featuredAuthorIndex={1}
      />,
    );
    await user.click(screen.getByRole("button", { name: "next slide" }));
    const cards = screen.getAllByTestId("author-list-card-root");
    expect(cards[0]).toHaveTextContent("Caroline Downey");
    expect(cards[0]).toHaveClass("md:z-10");
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
  });

  it("emphasizes no card in a static row without a curated author", () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: 2, trackFits: true });
    render(<AuthorContentPackage {...baseProps} authors={createAuthors(2)} />);
    const cards = screen.getAllByTestId("author-list-card-root");
    expect(cards[0]).not.toHaveClass("md:z-10");
    expect(cards[1]).not.toHaveClass("md:z-10");
  });

  it("features only the centered card and follows paging", async () => {
    const user = userEvent.setup();
    render(<AuthorContentPackage {...baseProps} />);
    const cards = screen.getAllByTestId("author-list-card-root");
    expect(cards[1]).toHaveClass("md:z-10");
    expect(cards[2]).not.toHaveClass("md:z-10");

    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(cards[1]).not.toHaveClass("md:z-10");
    expect(cards[2]).toHaveClass("md:z-10");
  });

  it("tops up from the mount measurement when fewer than a page remains", () => {
    const onLoadMore = vi.fn();
    render(
      <AuthorContentPackage {...baseProps} hasMore onLoadMore={onLoadMore} />,
    );
    act(() => {
      mockEmblaApi.emit("slidesInView");
    });
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    expect(onLoadMore).toHaveBeenCalledWith(9);
  });

  it("does not request authors while the visibility measurement is empty", () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: 4, slidesInView: [] });
    const onLoadMore = vi.fn();
    render(
      <AuthorContentPackage {...baseProps} hasMore onLoadMore={onLoadMore} />,
    );
    act(() => {
      mockEmblaApi.emit("slidesInView");
    });
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("requests a three-page batch once as the user pages near the end", async () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: 6 });
    const onLoadMore = vi.fn();
    const user = userEvent.setup();
    render(
      <AuthorContentPackage
        {...baseProps}
        authors={createAuthors(6)}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );
    expect(onLoadMore).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(onLoadMore).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    expect(onLoadMore).toHaveBeenCalledWith(9);
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("requests a batch when paging backward wraps to the loaded tail", async () => {
    mockEmblaApi = createMockEmblaApi({ slideCount: 6 });
    const onLoadMore = vi.fn();
    const user = userEvent.setup();
    render(
      <AuthorContentPackage
        {...baseProps}
        authors={createAuthors(6)}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );
    expect(onLoadMore).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "previous slide" }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    expect(onLoadMore).toHaveBeenCalledWith(9);
  });

  it("retries after a load that ends without new authors", async () => {
    const onLoadMore = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <AuthorContentPackage {...baseProps} hasMore onLoadMore={onLoadMore} />,
    );
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    rerender(
      <AuthorContentPackage
        {...baseProps}
        hasMore
        isLoading
        onLoadMore={onLoadMore}
      />,
    );
    rerender(
      <AuthorContentPackage {...baseProps} hasMore onLoadMore={onLoadMore} />,
    );
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  it("does not request more authors when hasMore is false", async () => {
    const onLoadMore = vi.fn();
    const user = userEvent.setup();
    render(<AuthorContentPackage {...baseProps} onLoadMore={onLoadMore} />);
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("does not request more authors while a page is already loading", async () => {
    const onLoadMore = vi.fn();
    const user = userEvent.setup();
    render(
      <AuthorContentPackage
        {...baseProps}
        hasMore
        isLoading
        onLoadMore={onLoadMore}
      />,
    );
    await user.click(screen.getByRole("button", { name: "next slide" }));
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("renders nothing when there are no authors", () => {
    render(
      <AuthorContentPackage
        {...baseProps}
        authors={[]}
        data-testid="author-package"
      />,
    );
    expect(screen.queryByTestId("author-package")).not.toBeInTheDocument();
  });

  it("merges className onto the section", () => {
    render(
      <AuthorContentPackage
        {...baseProps}
        className="max-w-sm"
        data-testid="author-package"
      />,
    );
    expect(screen.getByTestId("author-package")).toHaveClass("max-w-sm");
  });

  it("has correct displayName", () => {
    expect(AuthorContentPackage.displayName).toBe("AuthorContentPackage");
  });
});
