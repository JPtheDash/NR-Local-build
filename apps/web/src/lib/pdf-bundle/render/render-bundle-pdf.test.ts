import { PDFDocument } from "pdf-lib";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { PdfBundleArticleDoc } from "@/lib/pdf-bundle/bundle-articles";
// Aliased so testing-library's render-result naming rule doesn't mistake the
// pdf generator for a component render.
import {
  buildBundleChunks,
  renderBundlePdf as generateBundlePdf,
} from "@/lib/pdf-bundle/render/render-bundle-pdf";

const mockFetchOembed = vi.hoisted(() => vi.fn());
const mockFetchSocialPost = vi.hoisted(() => vi.fn());

vi.mock("@/lib/oembed/fetch-oembed", () => ({
  fetchOembed: mockFetchOembed,
}));

vi.mock("@/lib/oembed/fetch-social-post", () => ({
  fetchSocialPost: mockFetchSocialPost,
}));

const textBlock = (
  key: string,
  text: string,
  overrides: Record<string, unknown> = {},
) => ({
  _type: "block" as const,
  _key: key,
  children: [{ _type: "span" as const, _key: `${key}-s`, text, marks: [] }],
  markDefs: [],
  style: "normal" as const,
  ...overrides,
});

const emptyArticleFields = {
  articleType: "article",
  articleTemplate: "fast",
  heroStyle: null,
  heroImage: null,
  featuredVideo: null,
  readingTime: null,
  isArchivalContent: true,
  accessLevel: null,
  mobileSummaryDek: "",
  extendedDek: "",
  whyThisMatters: null,
  topics: null,
  tags: null,
  section: null,
  podcastSeries: null,
  seoMetadata: null,
  pdfDownloadUrl: null,
  pdfDownloadFileName: null,
  simplecastEpisodeId: null,
  simplecastMp3Url: null,
  magazineIssue: null,
  relatedContent: null,
} satisfies Partial<PdfBundleArticleDoc>;

const articleWithPdfEmbed: PdfBundleArticleDoc = {
  ...emptyArticleFields,
  _id: "article-1",
  title: "The Archival Deep Dive",
  slug: "archival-deep-dive",
  heroImageUrl: "https://cdn.sanity.io/images/x/production/hero-1.jpg",
  heroImageCaption: "A caption for the hero image.",
  publicationDate: "2001-05-15",
  authors: [
    {
      _id: "person-1",
      displayNameByline: "Jane Writer",
      firstName: "Jane",
      middleName: null,
      lastName: "Writer",
      slug: "jane-writer",
      headshot: null,
      shortBio: null,
    },
  ],
  customByline: null,
  summaryDek: "A look back at the primary sources.",
  bodyCopy: [
    textBlock("b1", "Opening paragraph before the document."),
    {
      _type: "pdfEmbed",
      _key: "b2",
      file: undefined,
      scribdUrl: undefined,
      title: "The Source Memo",
      fileUrl: "https://cdn.sanity.io/files/x/production/memo.pdf",
      fileName: "memo.pdf",
    },
    textBlock("b3", "Closing paragraph after the document."),
  ],
};

const articleWithCards: PdfBundleArticleDoc = {
  ...emptyArticleFields,
  _id: "article-2",
  title: "Embeds of Every Kind",
  slug: "embeds-of-every-kind",
  heroImageUrl: null,
  heroImageCaption: null,
  publicationDate: null,
  authors: null,
  customByline: "The Editors",
  summaryDek: "",
  bodyCopy: [
    textBlock("c1", "Strong opinions follow.", {
      children: [
        {
          _type: "span",
          _key: "c1-s",
          text: "Strong opinions follow.",
          marks: ["strong"],
        },
      ],
    }),
    {
      _type: "videoEmbed",
      _key: "c2",
      url: "https://youtu.be/abc123",
      fileUrl: null,
    },
    { _type: "socialEmbed", _key: "c3", url: "https://x.com/nr/status/1" },
    {
      _type: "embedBlock",
      _key: "c4",
      embed: '<iframe src="https://charts.example.com/chart-1"></iframe>',
      title: "Poll results",
      height: 480,
    },
    textBlock("c5", "First item", { listItem: "number", level: 1 }),
    textBlock("c6", "Second item", { listItem: "number", level: 1 }),
  ],
};

async function buildOnePagePdf(): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  document.addPage();
  return document.save();
}

function fetchInputUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }
  if (input instanceof URL) {
    return input.href;
  }
  return input.url;
}

// A 1x1 transparent PNG, served for hero image requests.
const ONE_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

// Only the embed file and image URLs are intercepted; anything else the
// renderer fetches internally is delegated to the real implementation.
function stubEmbedFileFetch(response: () => Response): void {
  const realFetch = fetch;
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = fetchInputUrl(input);
      if (url.includes("cdn.sanity.io/files")) {
        return Promise.resolve(response());
      }
      if (url.includes("cdn.sanity.io/images")) {
        return Promise.resolve(
          new Response(new Uint8Array(ONE_PIXEL_PNG), {
            status: 200,
            headers: { "Content-Type": "image/png" },
          }),
        );
      }
      return realFetch(input, init);
    }),
  );
}

describe("buildBundleChunks", () => {
  it("splits around spliceable pdf embeds and keeps continuations", () => {
    const chunks = buildBundleChunks([articleWithPdfEmbed, articleWithCards]);

    expect(chunks.map((chunk) => chunk.kind)).toEqual(["doc", "embed", "doc"]);

    const [before, , after] = chunks;
    if (before?.kind !== "doc" || after?.kind !== "doc") {
      throw new Error("Expected doc chunks around the embed.");
    }

    expect(before.includeCover).toBe(true);
    expect(before.sections).toHaveLength(1);
    expect(before.sections[0]?.isStart).toBe(true);
    expect(before.sections[0]?.blocks.map((block) => block._key)).toEqual([
      "b1",
      "b2",
    ]);

    expect(after.includeCover).toBe(false);
    expect(after.sections).toHaveLength(2);
    expect(after.sections[0]?.isStart).toBe(false);
    expect(after.sections[0]?.blocks.map((block) => block._key)).toEqual([
      "b3",
    ]);
    expect(after.sections[1]?.article._id).toBe("article-2");
  });

  it("keeps a single doc chunk when nothing needs splicing", () => {
    const chunks = buildBundleChunks([articleWithCards]);
    expect(chunks.map((chunk) => chunk.kind)).toEqual(["doc"]);
  });
});

describe("renderBundlePdf", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("renders a merged pdf with cover, article pages, and spliced embed pages", async () => {
    mockFetchOembed.mockResolvedValue({
      iframeSrc: "https://www.youtube.com/embed/abc123",
      title: "A Video Title",
    });
    mockFetchSocialPost.mockResolvedValue({
      text: "The post text everyone is quoting.",
      authorName: "NR",
      platformName: "X",
    });

    const embedPdfBytes = await buildOnePagePdf();
    stubEmbedFileFetch(
      () =>
        new Response(new Uint8Array(embedPdfBytes), {
          status: 200,
          headers: { "Content-Type": "application/pdf" },
        }),
    );

    const output = await generateBundlePdf({
      articles: [articleWithPdfEmbed, articleWithCards],
      siteUrl: "https://www.example.com",
      generatedAt: "July 6, 2026",
    });

    expect(output.subarray(0, 5).toString()).toBe("%PDF-");

    const merged = await PDFDocument.load(new Uint8Array(output));
    // Cover + article 1 opening + 1 spliced embed page + article 1
    // continuation + article 2.
    expect(merged.getPageCount()).toBe(5);
  });

  it("degrades to the link card when the embedded pdf cannot be fetched", async () => {
    mockFetchOembed.mockResolvedValue(null);
    mockFetchSocialPost.mockResolvedValue(null);
    stubEmbedFileFetch(() => new Response(null, { status: 404 }));

    const output = await generateBundlePdf({
      articles: [articleWithPdfEmbed],
      siteUrl: "https://www.example.com",
      generatedAt: "July 6, 2026",
    });

    const merged = await PDFDocument.load(new Uint8Array(output));
    // Cover + opening + continuation; no spliced page.
    expect(merged.getPageCount()).toBe(3);
  });
});
