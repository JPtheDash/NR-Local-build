import { fetchOembed } from "@/lib/oembed/fetch-oembed";
import { fetchSocialPost } from "@/lib/oembed/fetch-social-post";
import type {
  PdfBundleArticleDoc,
  PdfBundleBodyBlock,
} from "@/lib/pdf-bundle/bundle-articles";

export type VideoEmbedResource = Readonly<{
  type: "video";
  title?: string;
  // A data URI: react-pdf fetches remote images at render time and fails the
  // whole render on a broken one, so thumbnails are prefetched here instead.
  thumbnailDataUri?: string;
}>;

export type SocialEmbedResource = Readonly<{
  type: "social";
  text: string;
  authorName?: string;
  platformName: string;
}>;

export type EmbedResource = VideoEmbedResource | SocialEmbedResource;

// Keyed by the body block's _key.
export type EmbedResources = ReadonlyMap<string, EmbedResource>;

const THUMBNAIL_TIMEOUT_MS = 5_000;
const MAX_THUMBNAIL_BYTES = 2_000_000;

const EMBEDDABLE_IMAGE_TYPES = new Set(["image/jpeg", "image/png"]);

async function fetchThumbnailDataUri(url: string): Promise<string | undefined> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), THUMBNAIL_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return undefined;
    }

    const contentType = response.headers.get("content-type") ?? "";
    const mimeType = contentType.split(";", 1)[0]?.trim() ?? "";
    if (!EMBEDDABLE_IMAGE_TYPES.has(mimeType)) {
      return undefined;
    }

    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_THUMBNAIL_BYTES) {
      return undefined;
    }

    return `data:${mimeType};base64,${Buffer.from(bytes).toString("base64")}`;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
}

async function resolveVideoResource(url: string): Promise<VideoEmbedResource> {
  const oembed = await fetchOembed(url);
  const thumbnailDataUri =
    oembed?.thumbnailUrl == null
      ? undefined
      : await fetchThumbnailDataUri(oembed.thumbnailUrl);

  return {
    type: "video",
    title: oembed?.title,
    thumbnailDataUri,
  };
}

async function resolveSocialResource(
  url: string,
): Promise<SocialEmbedResource | null> {
  const post = await fetchSocialPost(url);
  if (post == null) {
    return null;
  }

  return {
    type: "social",
    text: post.text,
    authorName: post.authorName,
    platformName: post.platformName,
  };
}

async function resolveBlockResource(
  block: PdfBundleBodyBlock,
): Promise<[string, EmbedResource] | null> {
  if (block._type === "videoEmbed" && block.url != null) {
    return [block._key, await resolveVideoResource(block.url)];
  }

  if (block._type === "socialEmbed" && block.url != null) {
    const resource = await resolveSocialResource(block.url);
    return resource == null ? null : [block._key, resource];
  }

  return null;
}

/**
 * Prefetches everything the PDF's embed cards need (oEmbed titles, video
 * thumbnails, social post text) so the react-pdf document renders without
 * network access. Any failed lookup degrades that card to a plain link.
 */
export async function resolveEmbedResources(
  articles: PdfBundleArticleDoc[],
): Promise<EmbedResources> {
  const blocks = articles.flatMap((article) => article.bodyCopy ?? []);
  const entries = await Promise.all(blocks.map(resolveBlockResource));
  return new Map(
    entries.filter((entry): entry is [string, EmbedResource] => entry != null),
  );
}

// Keyed by the article's _id.
export type HeroImages = ReadonlyMap<string, string>;

/**
 * Prefetches each article's hero image as a data URI, forcing a JPEG of
 * bounded width through the Sanity image CDN so react-pdf never sees an
 * unsupported format. A failed fetch just drops that article's hero.
 */
export async function resolveHeroImages(
  articles: PdfBundleArticleDoc[],
): Promise<HeroImages> {
  const entries = await Promise.all(
    articles.map(async (article): Promise<[string, string] | null> => {
      if (article.heroImageUrl == null) {
        return null;
      }
      const dataUri = await fetchThumbnailDataUri(
        `${article.heroImageUrl}?fm=jpg&w=1200&q=80`,
      );
      return dataUri == null ? null : [article._id, dataUri];
    }),
  );

  return new Map(entries.filter((entry) => entry != null));
}
