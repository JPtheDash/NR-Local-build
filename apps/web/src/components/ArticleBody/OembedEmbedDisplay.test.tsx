import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { OembedEmbedDisplay } from "./OembedEmbedDisplay";

describe("OembedEmbedDisplay", () => {
  it("renders the resolved iframe src in a frame", () => {
    render(
      <OembedEmbedDisplay
        result={{
          iframeSrc: "https://player.vimeo.com/video/123",
          height: 300,
        }}
        href="https://vimeo.com/123"
        title="Embedded video"
        fallbackLabel="Watch video"
      />,
    );

    expect(screen.getByTitle("Embedded video")).toHaveAttribute(
      "src",
      "https://player.vimeo.com/video/123",
    );
  });

  it("uses the provider height when no className is set", () => {
    render(
      <OembedEmbedDisplay
        result={{
          iframeSrc: "https://player.vimeo.com/video/123",
          height: 300,
        }}
        href="https://vimeo.com/123"
        title="Embedded content"
        fallbackLabel="Open embedded content"
      />,
    );

    expect(screen.getByTitle("Embedded content")).toHaveStyle({
      height: "300px",
    });
  });

  it("keeps scrolling enabled, since the provider reports its own height", () => {
    render(
      <OembedEmbedDisplay
        result={{
          iframeSrc: "https://www.scribd.com/embeds/123/content",
          height: 600,
        }}
        href="https://www.scribd.com/document/123/Title"
        title="Embedded document"
        fallbackLabel="Open document"
      />,
    );

    expect(screen.getByTitle("Embedded document")).not.toHaveAttribute(
      "scrolling",
    );
  });

  it("renders a fallback link when no result is resolved", () => {
    render(
      <OembedEmbedDisplay
        result={null}
        href="https://vimeo.com/123"
        title="Embedded video"
        fallbackLabel="Watch video"
      />,
    );

    expect(screen.getByRole("link", { name: "Watch video" })).toHaveAttribute(
      "href",
      "https://vimeo.com/123",
    );
  });
});
