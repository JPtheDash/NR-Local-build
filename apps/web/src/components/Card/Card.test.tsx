import { createRef } from "react";
import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { Card } from "./Card";

const videoImage = {
  alt: "Video thumbnail",
  height: 360,
  src: "/test-video-thumb.jpg",
  width: 640,
};

const magazineCoverImage = {
  alt: "Magazine cover",
  height: 400,
  src: "/cover.jpg",
  width: 300,
};

describe("Card", () => {
  it("renders title as a level-2 heading", () => {
    render(<Card title="Headline" />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Headline" }),
    ).toBeInTheDocument();
  });

  it("renders title as a paragraph when titleAs is p", () => {
    render(<Card title="Headline" titleAs="p" />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.getByText("Headline").tagName).toBe("P");
  });

  it("renders comments badge after byline when comments prop is set", () => {
    render(
      <Card
        authors={[
          {
            _id: "author-1",
            href: "/author/author-name",
            name: "Author Name",
          },
        ]}
        comments="100+"
        title="Story title"
      />,
    );
    expect(screen.getByText("100+")).toBeInTheDocument();
    const badge = screen.getByText("100+").parentElement;
    expect(badge?.querySelector("svg")).toBeInTheDocument();
  });

  it("omits comments badge on video variant", () => {
    render(
      <Card
        comments="100+"
        image={videoImage}
        title="Video"
        variant="video"
        videoDuration="1:00"
      />,
    );
    expect(screen.queryByText("100+")).not.toBeInTheDocument();
  });

  it("maps eyebrow, description, and authors into the header stack per style guide", () => {
    render(
      <Card
        authors={[
          {
            _id: "author-1",
            href: "/author/author-name",
            name: "Author Name",
          },
        ]}
        description="Dek copy for the card."
        eyebrow="Category"
        title="Story title"
      />,
    );
    expect(screen.getByText("Category")).toBeInTheDocument();
    expect(screen.getByText("Story title")).toBeInTheDocument();
    expect(screen.getByText("Dek copy for the card.")).toBeInTheDocument();
    expect(screen.getByText("Author Name")).toBeInTheDocument();
    expect(screen.getByText("by", { exact: true })).toBeInTheDocument();
  });

  it("uses compact heading styles when size is xs", () => {
    render(<Card title="Short" size="xs" />);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Short",
    });
    expect(heading).toHaveClass("heading-2xs-regular");
  });

  it("uses sm heading typography when size is sm", () => {
    render(<Card title="Sm title" size="sm" />);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Sm title",
    });
    expect(heading).toHaveClass("heading-xs-regular");
  });

  it("uses xs body typography for description when size is xs", () => {
    render(<Card description="Extra small dek" size="xs" title="T" />);
    const dek = screen.getByText("Extra small dek");
    expect(dek).toHaveClass("body-xs-regular");
  });

  it("uses sm body typography for description when size is md", () => {
    render(<Card description="Md dek copy" size="md" title="T" />);
    expect(screen.getByText("Md dek copy")).toHaveClass("body-sm-regular");
  });

  it("uses sm body typography for description when size is sm", () => {
    render(<Card description="Sm dek copy" size="sm" title="T" />);
    expect(screen.getByText("Sm dek copy")).toHaveClass("body-sm-regular");
  });

  it("omits eyebrow when eyebrow prop is omitted", () => {
    render(<Card description="Only dek" title="H" />);
    expect(
      screen.getByRole("heading", { level: 2, name: "H" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Only dek")).toBeInTheDocument();
    expect(screen.queryByText("Category")).not.toBeInTheDocument();
  });

  it("treats empty string description as absent", () => {
    render(<Card data-testid="card-root" description="" title="T" />);
    expect(screen.getByRole("heading", { name: "T" })).toBeInTheDocument();
    expect(screen.queryAllByRole("paragraph")).toHaveLength(0);
  });

  it("omits byline when authors are absent", () => {
    render(<Card data-testid="card-root" title="T" />);
    expect(screen.queryByText("by", { exact: true })).not.toBeInTheDocument();
  });

  it("merges className onto the root", () => {
    render(<Card className="max-w-sm" data-testid="card-root" title="T" />);
    const root = screen.getByTestId("card-root");
    expect(root).toHaveClass("max-w-sm");
  });

  it("has correct displayName", () => {
    expect(Card.displayName).toBe("Card");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Card ref={ref} title="T" />);
    expect(ref.current?.tagName).toBe("DIV");
  });

  it("video variant uses compact heading token for md size", () => {
    render(
      <Card
        image={videoImage}
        size="md"
        title="Video headline"
        variant="video"
        videoDuration="11:30"
      />,
    );
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Video headline",
    });
    expect(heading).toHaveClass("heading-2xs-regular");
  });

  it("video variant renders title and duration badge", () => {
    render(
      <Card
        image={videoImage}
        title="Video"
        variant="video"
        videoDuration="11:30"
      />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Video" }),
    ).toBeInTheDocument();
    expect(screen.getByText("11:30")).toBeInTheDocument();
  });

  it("video variant uses horizontal layout at md", () => {
    render(
      <Card
        image={videoImage}
        size="md"
        title="Video"
        variant="video"
        videoDuration="11:30"
      />,
    );
    const root = screen.getByTestId("card-root");
    expect(root).toHaveClass("flex-row", "gap-6");
  });

  it("video variant omits eyebrow when eyebrow is set", () => {
    render(
      <Card
        eyebrow="Category"
        image={videoImage}
        title="Video"
        variant="video"
        videoDuration="11:30"
      />,
    );
    expect(screen.queryByText("Category")).not.toBeInTheDocument();
  });

  it("video variant renders thumbnail image as decorative", () => {
    render(
      <Card
        image={videoImage}
        title="Video"
        variant="video"
        videoDuration="5:00"
      />,
    );
    expect(screen.getByRole("presentation")).toHaveAttribute("alt", "");
  });

  it("wraps the card in a Next.js link when link prop is set on video variant", () => {
    render(
      <Card
        link={{ href: "/stories/1" }}
        title="Linked card"
        variant="video"
        videoDuration="5:00"
      />,
    );
    const link = screen.getByRole("link", { name: /linked card/i });
    expect(link).toHaveAttribute("href", "/stories/1");
    expect(link.querySelector('[data-testid="card-root"]')).toBeInTheDocument();
  });

  it("links only the title when link prop is set on image variant", () => {
    render(
      <Card
        link={{ href: "/stories/title-only" }}
        title="Title link card"
        variant="image"
      />,
    );
    const link = screen.getByRole("link", { name: "Title link card" });
    expect(link).toHaveAttribute("href", "/stories/title-only");
    expect(link.closest('[data-testid="card-root"]')?.tagName).toBe("DIV");
  });

  it("applies optional imageAspectRatio on md stacked image card", () => {
    render(
      <Card
        image={videoImage}
        imageAspectRatio="3/4"
        size="md"
        title="Portrait card"
        variant="image"
      />,
    );
    const img = screen.getByRole("presentation");
    expect(img).toHaveClass("aspect-3/4");
    expect(img).not.toHaveClass("aspect-video");
  });

  it("applies flex-row and 3:4 image for md image mediaLeft layout", () => {
    render(
      <Card
        image={videoImage}
        imageLayout="mediaLeft"
        size="md"
        title="Featured"
        variant="image"
      />,
    );
    expect(screen.getByTestId("card-root")).toHaveClass("flex-row", "gap-6");
    expect(screen.getByRole("presentation")).toHaveClass("aspect-3/4");
  });

  it("applies flex-col gap-4 to image card at md", () => {
    render(<Card size="md" title="Image md" variant="image" />);
    expect(screen.getByTestId("card-root")).toHaveClass("flex-col", "gap-4");
  });

  it("applies flex-col-reverse gap-4 to image card at md when reverse is true", () => {
    render(<Card reverse size="md" title="R" variant="image" />);
    expect(screen.getByTestId("card-root")).toHaveClass(
      "flex-col-reverse",
      "gap-4",
    );
  });

  it("applies flex-row-reverse to video card at md when reverse is true", () => {
    render(
      <Card
        image={videoImage}
        reverse
        size="md"
        title="R"
        variant="video"
        videoDuration="1:00"
      />,
    );
    expect(screen.getByTestId("card-root")).toHaveClass(
      "flex-row-reverse",
      "gap-6",
    );
  });

  it("applies flex-row-reverse for sm size when reverse is true", () => {
    render(<Card reverse size="sm" title="Small reverse" variant="image" />);
    expect(screen.getByTestId("card-root")).toHaveClass("flex-row-reverse");
  });

  it("adds rounded-base to root for video variant", () => {
    render(
      <Card
        data-testid="card-root"
        image={videoImage}
        title="V"
        variant="video"
        videoDuration="0:30"
      />,
    );
    expect(screen.getByTestId("card-root")).toHaveClass("rounded-base");
  });

  it("omits image when image prop is absent on video variant", () => {
    render(<Card title="No media" variant="video" />);
    expect(screen.queryByRole("presentation")).toBeNull();
  });

  it("omits duration badge when variant is video but videoDuration is absent", () => {
    render(
      <Card
        data-testid="card-root"
        image={videoImage}
        title="No badge"
        variant="video"
      />,
    );
    expect(screen.getByRole("presentation")).toBeInTheDocument();
    const root = screen.getByTestId("card-root");
    expect(root.querySelector("svg")).toBeNull();
  });

  it("merges image className with intrinsic video frame classes", () => {
    render(
      <Card
        image={{ ...videoImage, className: "brightness-90" }}
        title="Styled video"
        variant="video"
        videoDuration="2:00"
      />,
    );
    const img = screen.getByRole("presentation");
    expect(img).toHaveClass("size-full", "object-cover", "brightness-90");
  });

  it("omits description on video variant when description is set", () => {
    render(
      <Card
        description="Should not show"
        image={videoImage}
        title="Vid"
        variant="video"
        videoDuration="1:00"
      />,
    );
    expect(screen.queryByText("Should not show")).not.toBeInTheDocument();
  });

  it("applies md image layout classes to the image element", () => {
    render(
      <Card
        image={{
          alt: "Hero",
          height: 90,
          src: "/test-image.jpg",
          width: 160,
        }}
        title="With image"
      />,
    );
    const img = screen.getByRole("presentation");
    expect(img).toHaveClass("aspect-video", "h-auto", "w-full", "object-cover");
  });

  it("renders image as decorative when image prop is set", () => {
    render(
      <Card
        image={{
          alt: "Hero",
          height: 90,
          src: "/test-image.jpg",
          width: 160,
        }}
        title="With image"
      />,
    );
    expect(screen.getByRole("presentation")).toHaveAttribute("alt", "");
  });

  it("applies fixed 80px image dimensions for sm size", () => {
    render(
      <Card
        image={{
          alt: "Thumbnail",
          height: 80,
          src: "/thumb.jpg",
          width: 80,
        }}
        size="sm"
        title="Sm title"
        variant="image"
      />,
    );
    expect(screen.getByRole("presentation")).toHaveClass(
      "size-20",
      "shrink-0",
      "object-cover",
    );
  });

  it("applies video frame width classes for xs size", () => {
    render(
      <Card
        image={videoImage}
        size="xs"
        title="Tiny video"
        variant="video"
        videoDuration="0:10"
      />,
    );
    const frame = within(screen.getByTestId("card-root")).getByRole(
      "presentation",
    ).parentElement;
    expect(frame).toHaveClass("w-20");
  });

  it("author variant renders title and hides avatar from accessibility tree", () => {
    render(
      <Card
        image={{ alt: "Profile photo", src: "/avatar.jpg" }}
        title="Author card"
        variant="author"
      />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Author card" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { hidden: true })).toBeInTheDocument();
  });

  it("magazineCover variant renders linked cover image with magazine frame classes", () => {
    render(
      <Card
        image={magazineCoverImage}
        title="April 2026"
        link={{ href: "/magazine/april-2026" }}
        variant="magazineCover"
      />,
    );
    const coverLinks = screen
      .getAllByRole("link", { hidden: true })
      .filter((link) => link.getAttribute("aria-hidden") === "true");
    expect(coverLinks).toHaveLength(1);
    const coverLink = coverLinks[0];
    expect(coverLink).toHaveAttribute("href", "/magazine/april-2026");
    expect(coverLink).toHaveClass(
      "aspect-3/4",
      "bg-bg-card-magazine-primary",
      "rounded-sm",
    );
    expect(
      within(coverLink).getByRole("presentation", { hidden: true }),
    ).toHaveAttribute("alt", "");
  });

  it("magazineCover variant renders eyebrow and linked title", () => {
    render(
      <Card
        eyebrow="Latest Issue"
        image={magazineCoverImage}
        title="April 2026"
        link={{ href: "/magazine/april-2026" }}
        variant="magazineCover"
      />,
    );
    expect(screen.getByText("Latest Issue")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "April 2026" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "April 2026" })).toHaveAttribute(
      "href",
      "/magazine/april-2026",
    );
  });

  it("magazineCover variant renders action link when actionLabel is set", () => {
    render(
      <Card
        actionLabel="View The Issue"
        image={magazineCoverImage}
        title="April 2026"
        link={{ href: "/magazine/april-2026" }}
        variant="magazineCover"
      />,
    );
    expect(
      screen.getByRole("link", { name: "View The Issue" }),
    ).toHaveAttribute("href", "/magazine/april-2026");
  });

  it("magazineCover variant omits action link when actionLabel is absent", () => {
    render(
      <Card
        image={magazineCoverImage}
        title="April 2026"
        link={{ href: "/magazine/april-2026" }}
        variant="magazineCover"
      />,
    );
    expect(
      screen.queryByRole("link", { name: "View The Issue" }),
    ).not.toBeInTheDocument();
  });

  it("magazineCover variant applies vertical shell spacing classes", () => {
    render(
      <Card
        data-testid="card-root"
        image={magazineCoverImage}
        title="April 2026"
        link={{ href: "/magazine/april-2026" }}
        variant="magazineCover"
      />,
    );
    expect(screen.getByTestId("card-root")).toHaveClass(
      "flex-col",
      "gap-6",
      "lg:gap-5",
    );
  });

  it("magazineCover variant uses 24px heading", () => {
    render(
      <Card
        image={magazineCoverImage}
        title="April 2026"
        link={{ href: "/magazine/april-2026" }}
        variant="magazineCover"
      />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "April 2026" }),
    ).toHaveClass("heading-md-regular");
  });

  it("normal md card uses 24px heading", () => {
    render(<Card title="Story title" size="md" />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Story title" }),
    ).toHaveClass("heading-md-regular");
  });

  it("magazineCover variant does not wrap card in an outer link when link is set", () => {
    render(
      <Card
        image={magazineCoverImage}
        link={{ href: "/magazine/april-2026" }}
        title="April 2026"
        variant="magazineCover"
      />,
    );
    expect(screen.getByTestId("card-root").parentElement?.tagName).not.toBe(
      "A",
    );
  });
});
