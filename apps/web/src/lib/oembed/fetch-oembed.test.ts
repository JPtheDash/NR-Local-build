import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { fetchOembed } from "@/lib/oembed/fetch-oembed";
import { server } from "@/lib/test/msw/server";

const YOUTUBE_OEMBED = "https://www.youtube.com/oembed";

describe("fetchOembed", () => {
  it("returns the iframe src and dimensions for a server-iframe provider", async () => {
    server.use(
      http.get(YOUTUBE_OEMBED, () =>
        HttpResponse.json({
          type: "video",
          html: '<iframe src="https://www.youtube.com/embed/abc?feature=oembed" width="480" height="270"></iframe>',
          width: 480,
          height: 270,
          title: "A video",
        }),
      ),
    );

    const result = await fetchOembed("https://www.youtube.com/watch?v=abc");

    expect(result).toEqual({
      iframeSrc: "https://www.youtube.com/embed/abc?feature=oembed",
      width: 480,
      height: 270,
      title: "A video",
    });
  });

  it("returns null when the oEmbed html has no iframe", async () => {
    server.use(
      http.get(YOUTUBE_OEMBED, () =>
        HttpResponse.json({
          type: "rich",
          html: "<blockquote>just text</blockquote>",
        }),
      ),
    );

    expect(await fetchOembed("https://www.youtube.com/watch?v=abc")).toBeNull();
  });

  it("returns null when the iframe src host is not on the provider allowlist", async () => {
    server.use(
      http.get(YOUTUBE_OEMBED, () =>
        HttpResponse.json({
          type: "video",
          html: '<iframe src="https://evil.example.com/embed/abc"></iframe>',
        }),
      ),
    );

    expect(await fetchOembed("https://www.youtube.com/watch?v=abc")).toBeNull();
  });

  it("returns null when the provider responds with an error status", async () => {
    server.use(
      http.get(YOUTUBE_OEMBED, () => new HttpResponse(null, { status: 404 })),
    );

    expect(await fetchOembed("https://www.youtube.com/watch?v=abc")).toBeNull();
  });

  it("returns null for a URL that is not on the provider allowlist", async () => {
    expect(await fetchOembed("https://example.com/watch?v=abc")).toBeNull();
  });

  it("returns null when the provider responds with malformed JSON", async () => {
    server.use(http.get(YOUTUBE_OEMBED, () => HttpResponse.text("not json")));

    expect(await fetchOembed("https://www.youtube.com/watch?v=abc")).toBeNull();
  });
});
