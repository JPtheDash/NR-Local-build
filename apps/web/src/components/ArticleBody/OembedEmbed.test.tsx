import { render, screen } from "@/lib/test/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchOembed } from "@/lib/oembed/fetch-oembed";

import { OembedEmbed } from "./OembedEmbed";

vi.unmock("@/components/ArticleBody/OembedEmbed");
vi.mock("@/lib/oembed/fetch-oembed", () => ({ fetchOembed: vi.fn() }));

const mockFetchOembed = vi.mocked(fetchOembed);

describe("OembedEmbed", () => {
  beforeEach(() => {
    mockFetchOembed.mockReset();
  });

  it("renders the resolved embed in a frame", async () => {
    mockFetchOembed.mockResolvedValue({
      iframeSrc: "https://player.vimeo.com/video/123",
      height: 300,
    });

    render(
      await OembedEmbed({
        url: "https://vimeo.com/123",
        title: "Embedded video",
        fallbackLabel: "Watch video",
      }),
    );

    expect(screen.getByTitle("Embedded video")).toHaveAttribute(
      "src",
      "https://player.vimeo.com/video/123",
    );
  });

  it("renders a fallback link when the embed cannot be resolved", async () => {
    mockFetchOembed.mockResolvedValue(null);

    render(
      await OembedEmbed({
        url: "https://vimeo.com/123",
        title: "Embedded video",
        fallbackLabel: "Watch video",
      }),
    );

    expect(screen.getByRole("link", { name: "Watch video" })).toHaveAttribute(
      "href",
      "https://vimeo.com/123",
    );
  });
});
