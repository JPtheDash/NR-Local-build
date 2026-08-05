import {
  SUPPORTED_PODCAST_PLATFORMS,
  SUPPORTED_SOCIAL_PLATFORMS,
  SUPPORTED_VIDEO_PLATFORMS,
  isUrlOnSupportedPlatforms,
} from "@nr/shared/supported-platforms";
import type { Tags } from "@nr/sanity/types";
import {
  convertWpHtmlToBlocks,
  createSanityImportImage,
  createSanitySlug,
  decodeHtmlEntities,
  deriveDocumentId,
  derivePortableTextKey,
  getMetaField,
  getMetaReferenceField,
  getPostField,
  getProjectionValue,
  normalizePhpParsedList,
  parsePhpSerializedMetaValue,
  type SanityImportImage,
  type WpExtractItem,
  type WpHtmlCustomBlockNode,
} from "@nr/wordpress-to-sanity/transform";

import { accessLevelIdForPremium } from "@/utils/access-level/access-level";
import { isBlacklistedAuthor } from "@/utils/author/author-blacklist";
import {
  deprecatedCategoryFallbackTopicTitleByOldCategoryName,
  deprecatedCategoryOldNames,
  deprecatedSectionOldNames,
  legacySectionDocumentId,
  legacyTopicDocumentId,
  normalizeTermName,
  sectionDocumentId,
  sectionFallbackTopicTitleByOldCategoryName,
  sectionRowByOldSectionName,
  topicDocumentId,
  topicRowByOldCategoryName,
  topicRowByOldSectionName,
  topicRowsByFreeformTag,
} from "@/utils/taxonomy-mapping/taxonomy-mapping";
import {
  ARTICLE_TARGET_CONFIG,
  FALLBACK_TAXONOMY_TITLE_BY_ARTICLE_TYPE,
  type ArticleBodyCustomBlock,
  type ArticleHeroImageImport,
  type ArticleImportDocument,
  type ArticleTypeValue,
} from "@/utils/article/article.config";

// `@sanity/import` reference shape; assignable to the generated branded refs.
type ArticleReference = {
  _type: "reference";
  _key: string;
  _ref: string;
  _weak?: boolean;
};

// Block style for drop caps, matching the article RTE's `articleBodyCopyDropCapStyleValue`.
const ARTICLE_BODY_DROP_CAP_STYLE = "dropcap";

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function resolvedRecord(
  item: WpExtractItem,
  key: string,
): Record<string, unknown> | undefined {
  return asRecord((item as Record<string, unknown>)[key]);
}

function taxonomyRows(item: WpExtractItem): Record<string, unknown>[] {
  const taxonomy = (item as Record<string, unknown>).taxonomy;
  if (!Array.isArray(taxonomy)) {
    return [];
  }
  return taxonomy.flatMap((row) => {
    const record = asRecord(row);
    return record === undefined ? [] : [record];
  });
}

function referencePostField(
  item: WpExtractItem,
  referenceKey: string,
  field: string,
): string | undefined {
  const reference = resolvedRecord(item, "metaReferences");
  const nested = asRecord(reference?.[referenceKey]);
  const post = asRecord(nested?.post);
  return nonEmptyString(post?.[field]);
}

function withHttps(url: string): string {
  return url.startsWith("//") ? `https:${url}` : url;
}

function articleTypeFromItem(item: WpExtractItem): ArticleTypeValue {
  const postType = getPostField(item, "post_type");
  if (postType === "video") {
    return "video";
  }
  if (postType === "podcast") {
    return "podcast";
  }
  return "article";
}

function supportedVideoUrl(rawUrl: string): string | undefined {
  const url = withHttps(rawUrl);
  return isUrlOnSupportedPlatforms(url, SUPPORTED_VIDEO_PLATFORMS)
    ? url
    : undefined;
}

// _jw_video_id stores a bare JW media id (e.g. "Oth9yGTW"); JW's default
// responsive embed URL is built from it directly — no live API calls.
export function jwPlayerVideoUrl(item: WpExtractItem): string | undefined {
  const jwVideoId = getMetaField(item, "_jw_video_id");
  if (jwVideoId === undefined) {
    return undefined;
  }
  return supportedVideoUrl(
    `https://cdn.jwplayer.com/players/${jwVideoId}.html`,
  );
}

// JW Player (_jw_video_id, a bare media id) is checked first as the dominant
// legacy provider; video-settings' Aniview URL is the fallback. Other
// providers (e.g. raw self-hosted MP4s) are intentionally dropped here,
// deferred to a future backfill.
export function featuredVideoEmbed(
  item: WpExtractItem,
): ArticleImportDocument["featuredVideo"] {
  const jwUrl = jwPlayerVideoUrl(item);
  if (jwUrl !== undefined) {
    return { _type: "videoEmbed", url: jwUrl, orientation: "horizontal" };
  }

  const video = asRecord(getProjectionValue(item, "video"));
  const aniviewVideoUrl = nonEmptyString(video?.aniviewVideoUrl);
  const supportedUrl =
    aniviewVideoUrl !== undefined
      ? supportedVideoUrl(aniviewVideoUrl)
      : undefined;
  return supportedUrl !== undefined
    ? { _type: "videoEmbed", url: supportedUrl, orientation: "horizontal" }
    : undefined;
}

function articleSimplecastPodcast(
  item: WpExtractItem,
): ArticleImportDocument["simplecastPodcast"] {
  const simplecastEpisodeId = getMetaField(item, "simplecast_episode_id");
  const simplecastMp3Url = getMetaField(item, "simplecast_mp3_url");
  if (simplecastEpisodeId === undefined && simplecastMp3Url === undefined) {
    return undefined;
  }
  return {
    _type: "simplecastPodcast",
    ...(simplecastEpisodeId !== undefined ? { simplecastEpisodeId } : {}),
    ...(simplecastMp3Url !== undefined ? { simplecastMp3Url } : {}),
  };
}

// A podcast belongs to the first assigned `series` term; the podcast-series
// migration keys documents off the same term slug.
function articlePodcastSeries(
  item: WpExtractItem,
): ArticleImportDocument["podcastSeries"] {
  for (const row of taxonomyRows(item)) {
    if (row.taxonomy !== "series") {
      continue;
    }
    const slug = nonEmptyString(row.slug);
    if (slug === undefined) {
      continue;
    }
    return {
      _type: "reference",
      _ref: deriveDocumentId(
        ARTICLE_TARGET_CONFIG.podcastSeriesNamespace,
        slug,
      ),
    };
  }
  return undefined;
}

function supportedSocialUrl(rawUrl: string): string | undefined {
  const url = withHttps(rawUrl);
  return isUrlOnSupportedPlatforms(url, SUPPORTED_SOCIAL_PLATFORMS)
    ? url
    : undefined;
}

function isScribdUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname === "scribd.com" || hostname.endsWith(".scribd.com");
  } catch {
    return false;
  }
}

function positiveInteger(value: string | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function iframeToEmbed(
  node: WpHtmlCustomBlockNode,
): ArticleBodyCustomBlock | null {
  const src = nonEmptyString(node.attribs.src);
  if (src === undefined) {
    return null;
  }
  const videoUrl = supportedVideoUrl(src);
  if (videoUrl !== undefined) {
    return { _type: "videoEmbed", _key: node.key, url: videoUrl };
  }
  const socialUrl = supportedSocialUrl(src);
  if (socialUrl !== undefined) {
    return { _type: "socialEmbed", _key: node.key, url: socialUrl };
  }
  const url = withHttps(src);
  // Simplecast iframes are re-embedded explicitly via `simplecastPodcast`;
  // drop them here so the player doesn't also appear inline in body copy.
  if (isUrlOnSupportedPlatforms(url, SUPPORTED_PODCAST_PLATFORMS)) {
    return null;
  }
  if (isScribdUrl(url)) {
    return { _type: "pdfEmbed", _key: node.key, scribdUrl: url };
  }
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return null;
  }
  const height = positiveInteger(node.attribs.height);
  return {
    _type: "embedBlock",
    _key: node.key,
    embed: url,
    ...(height !== undefined ? { height } : {}),
  };
}

function imgToInlineImage(
  node: WpHtmlCustomBlockNode,
): ArticleBodyCustomBlock | null {
  const src = nonEmptyString(node.attribs.src);
  if (src === undefined) {
    return null;
  }
  const url = withHttps(src);
  // Relative srcs can't be resolved to an asset URL reliably; skip them.
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return null;
  }
  const image = createSanityImportImage(url);
  if (image === undefined) {
    return null;
  }
  const caption = nonEmptyString(node.attribs["data-wp-caption"]);
  const alt = nonEmptyString(node.attribs.alt) ?? caption ?? "";
  return {
    _type: "inlineImage",
    _key: node.key,
    image,
    alt: decodeHtmlEntities(alt),
    ...(caption !== undefined ? { caption: decodeHtmlEntities(caption) } : {}),
  };
}

// Embed blockquotes (Twitter, Instagram, TikTok) end with a canonical link to
// the post; other blockquotes fall back to standard blockquote handling.
const SOCIAL_EMBED_BLOCKQUOTE_CLASSES = new Set([
  "twitter-tweet",
  "twitter-video",
  "instagram-media",
  "tiktok-embed",
]);

export function blockquoteToSocialEmbed(
  node: WpHtmlCustomBlockNode,
): ArticleBodyCustomBlock | null {
  const classAttr = node.attribs.class;
  if (typeof classAttr !== "string") {
    return null;
  }
  const isEmbedBlockquote = classAttr
    .split(/\s+/)
    .some((className) => SOCIAL_EMBED_BLOCKQUOTE_CLASSES.has(className));
  if (!isEmbedBlockquote) {
    return null;
  }
  for (const link of [...node.links].reverse()) {
    const url = supportedSocialUrl(link);
    if (url !== undefined) {
      return { _type: "socialEmbed", _key: node.key, url };
    }
  }
  return null;
}

const PULL_QUOTE_BLOCKQUOTE_CLASS = "pullquote";

// WordPress marks a pull quote as `<blockquote class="pullquote">`; there is
// no separate attribution markup, so `attribution` is left unset on import.
export function blockquoteToPullQuote(
  node: WpHtmlCustomBlockNode,
): ArticleBodyCustomBlock | null {
  const classAttr = node.attribs.class;
  if (typeof classAttr !== "string") {
    return null;
  }
  const isPullQuote = classAttr
    .split(/\s+/)
    .includes(PULL_QUOTE_BLOCKQUOTE_CLASS);
  if (!isPullQuote) {
    return null;
  }
  const quote = decodeHtmlEntities(node.text.trim());
  if (quote.length === 0) {
    return null;
  }
  return { _type: "pullQuote", _key: node.key, quote };
}

function articleBodyCustomBlock(
  node: WpHtmlCustomBlockNode,
): ArticleBodyCustomBlock | null {
  if (node.tag === "iframe") {
    return iframeToEmbed(node);
  }
  if (node.tag === "img") {
    return imgToInlineImage(node);
  }
  if (node.tag === "blockquote") {
    return blockquoteToPullQuote(node) ?? blockquoteToSocialEmbed(node);
  }
  return null;
}

// Slideshow posts keep their images as `slides` meta rather than body HTML;
// each slide becomes an inlineImage block appended after the body copy.
export function slideshowImageBlocks(
  item: WpExtractItem,
  documentId: string,
): ArticleBodyCustomBlock[] {
  if (getPostField(item, "post_type") !== "slideshow") {
    return [];
  }
  const slides = getProjectionValue(item, "slides");
  if (!Array.isArray(slides)) {
    return [];
  }
  return slides.flatMap((slide, index) => {
    const entry = asRecord(slide);
    const imageReference = asRecord(entry?.image);
    const imageMeta = asRecord(imageReference?.meta) ?? imageReference;
    const relativePath = nonEmptyString(imageMeta?.["_wp_attached_file"]);
    const image =
      relativePath === undefined
        ? undefined
        : createSanityImportImage(relativePath);
    if (image === undefined) {
      return [];
    }
    const imagePost = asRecord(imageReference?.post);
    const caption =
      nonEmptyString(entry?.caption) ?? nonEmptyString(imageMeta?.credit);
    const alt = nonEmptyString(imagePost?.post_excerpt) ?? caption ?? "";
    return [
      {
        _type: "inlineImage" as const,
        _key: derivePortableTextKey(documentId, "slides", String(index)),
        image,
        alt: decodeHtmlEntities(alt),
        ...(caption !== undefined
          ? { caption: decodeHtmlEntities(caption) }
          : {}),
      },
    ];
  });
}

function articleBodyCopy(
  item: WpExtractItem,
  documentId: string,
): ArticleImportDocument["bodyCopy"] {
  const html = getPostField(item, "post_content");
  const blocks =
    html === undefined
      ? []
      : convertWpHtmlToBlocks(
          html,
          derivePortableTextKey(documentId, "bodyCopy"),
          {
            customBlockHandler: articleBodyCustomBlock,
            // WordPress wraps a drop-cap first letter in `<span class="drop">`.
            classBlockStyles: { drop: ARTICLE_BODY_DROP_CAP_STYLE },
          },
        );
  const withSlides = [...blocks, ...slideshowImageBlocks(item, documentId)];
  return withSlides.length > 0 ? withSlides : undefined;
}

function articleHeroImage(
  item: WpExtractItem,
  title: string,
): ArticleHeroImageImport | undefined {
  const relativePath = getMetaReferenceField(
    item,
    "thumbnail",
    "_wp_attached_file",
  );
  const image =
    relativePath === undefined
      ? undefined
      : createSanityImportImage(relativePath);
  if (image === undefined) {
    return undefined;
  }
  const caption =
    referencePostField(item, "thumbnail", "post_excerpt") ??
    getMetaReferenceField(item, "thumbnail", "credit");
  const alt =
    getMetaReferenceField(item, "thumbnail", "_wp_attachment_image_alt") ??
    referencePostField(item, "thumbnail", "post_excerpt") ??
    title;
  return {
    _type: "heroImage",
    image,
    alt: decodeHtmlEntities(alt),
    ...(caption !== undefined ? { caption: decodeHtmlEntities(caption) } : {}),
  };
}

function rowTermId(row: Record<string, unknown>): string | undefined {
  const value = row.term_id;
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return nonEmptyString(value);
}

// Terms of a taxonomy, with the `primary-*` term (by term_id) moved to the
// front so the article's primary topic/section is the first option.
function orderedTaxonomyRows(
  item: WpExtractItem,
  taxonomyName: string,
  primaryTermId: string | undefined,
): Record<string, unknown>[] {
  const rows = taxonomyRows(item).filter(
    (row) => row.taxonomy === taxonomyName,
  );
  if (primaryTermId === undefined) {
    return rows;
  }
  return [...rows].sort(
    (a, b) =>
      Number(rowTermId(b) === primaryTermId) -
      Number(rowTermId(a) === primaryTermId),
  );
}

function referencesFromTaxonomy(
  item: WpExtractItem,
  taxonomyName: string,
  namespace: string,
  documentId: string,
  normalizeSlug: (slug: string) => string = (slug) => slug,
  primaryTermId?: string,
  weak = false,
): ArticleReference[] {
  return orderedTaxonomyRows(item, taxonomyName, primaryTermId).flatMap(
    (row) => {
      const slug = nonEmptyString(row.slug);
      if (slug === undefined) {
        return [];
      }
      const refSlug = normalizeSlug(slug);
      return [
        {
          _type: "reference" as const,
          _key: derivePortableTextKey(documentId, taxonomyName, refSlug),
          _ref: deriveDocumentId(namespace, refSlug),
          ...(weak ? { _weak: true as const } : {}),
        },
      ];
    },
  );
}

// CoAuthors term slugs carry a `cap-` prefix; the person migration keys
// documents off the stripped slug, so byline references must strip it too.
function stripCapPrefix(slug: string): string {
  return slug.startsWith("cap-") ? slug.slice(4) : slug;
}

// An article belongs to a single section: the `primary-section` term if set,
// otherwise the first assigned section term. The legacy term name is mapped
// through the content team's controlled section list; a deprecated legacy
// section, or no section taxonomy at all, falls back to the section matching
// the article's own content type (Articles/Videos/Podcasts); a section
// present but absent from the doc entirely is migrated as-is, referencing the
// passthrough document `section.transform.ts` creates for it.
export function articleSection(
  item: WpExtractItem,
  articleType: ArticleTypeValue,
): NonNullable<ArticleImportDocument["section"]> {
  const fallbackSectionReference = {
    _type: "reference" as const,
    _ref: sectionDocumentId(
      FALLBACK_TAXONOMY_TITLE_BY_ARTICLE_TYPE[articleType],
    ),
  };
  const primaryTermId = getMetaField(item, "primary-section");
  for (const row of orderedTaxonomyRows(item, "section", primaryTermId)) {
    const name = nonEmptyString(row.name);
    const slug = nonEmptyString(row.slug);
    if (name === undefined || slug === undefined) {
      continue;
    }
    const normalized = normalizeTermName(decodeHtmlEntities(name));
    const mapped = sectionRowByOldSectionName.get(normalized);
    if (mapped !== undefined && mapped.newTitle !== null) {
      return {
        _type: "reference",
        _ref: sectionDocumentId(mapped.newTitle),
      };
    }
    if (deprecatedSectionOldNames.has(normalized)) {
      return fallbackSectionReference;
    }
    return {
      _type: "reference",
      _ref: legacySectionDocumentId(slug),
    };
  }
  return fallbackSectionReference;
}

// An article is skipped when any of its authors is blacklisted, so we don't
// import content attributed to authors excluded from the migration.
function hasBlacklistedAuthor(item: WpExtractItem): boolean {
  return taxonomyRows(item).some(
    (row) =>
      row.taxonomy === "author" &&
      isBlacklistedAuthor({
        slug: nonEmptyString(row.slug),
        name: nonEmptyString(row.name),
      }),
  );
}

// `premium` meta drives the access level: "1" → NR Plus, empty/absent → no
// accessLevel reference. The referenced accessLevel document is looked up by
// entitlement code (not created here).
function articleAccessLevel(
  item: WpExtractItem,
): ArticleImportDocument["accessLevel"] {
  const accessLevelId = accessLevelIdForPremium(getMetaField(item, "premium"));
  return accessLevelId === undefined
    ? undefined
    : { _type: "reference", _ref: accessLevelId };
}

function articleByline(
  item: WpExtractItem,
  documentId: string,
): NonNullable<ArticleImportDocument["byline"]> {
  return {
    _type: "bylineAuthors",
    // Permanently weak: WordPress can credit a byline to a user account with
    // no corresponding person record (no guest-author profile to migrate).
    // A dangling weak ref is harmless; a strong one fails the whole import
    // batch when @sanity/import tries to strengthen it.
    authors: referencesFromTaxonomy(
      item,
      "author",
      ARTICLE_TARGET_CONFIG.personNamespace,
      documentId,
      stripCapPrefix,
      undefined,
      true,
    ),
  };
}

function socialImageImport(item: WpExtractItem): SanityImportImage | undefined {
  const relativePath = getMetaReferenceField(
    item,
    "socialImage",
    "_wp_attached_file",
  );
  return relativePath === undefined
    ? undefined
    : createSanityImportImage(relativePath);
}

function articleSeoMetadata(
  item: WpExtractItem,
): ArticleImportDocument["seoMetadata"] {
  const title = getMetaField(item, "_meta_title");
  const description = getMetaField(item, "_meta_description");
  const noIndex = getMetaField(item, "post-no-index") === "1";
  const ogImage = socialImageImport(item);
  if (title === undefined && description === undefined && !noIndex) {
    return undefined;
  }
  return {
    _type: "seoMetadata",
    noIndex,
    ...(title !== undefined ? { title: decodeHtmlEntities(title) } : {}),
    ...(description !== undefined
      ? { description: decodeHtmlEntities(description) }
      : {}),
    ...(ogImage !== undefined ? { ogImage } : {}),
  };
}

// Tweet text comes from `_meta_tweet_text`, falling back to the older
// serialized `social` meta's `tweet` field.
function articlePostText(item: WpExtractItem): string | undefined {
  const tweetText = getMetaField(item, "_meta_tweet_text");
  if (tweetText !== undefined) {
    return tweetText;
  }
  const social = asRecord(getProjectionValue(item, "social"));
  return nonEmptyString(social?.tweet);
}

function articleSocialMedia(
  item: WpExtractItem,
): ArticleImportDocument["socialMedia"] {
  const headline = getMetaField(item, "_meta_social_title");
  const postText = articlePostText(item);
  const image = socialImageImport(item);
  if (headline === undefined && postText === undefined && image === undefined) {
    return undefined;
  }
  return {
    _type: "articleSocialMedia",
    ...(headline !== undefined
      ? { headline: decodeHtmlEntities(headline) }
      : {}),
    ...(postText !== undefined
      ? { postText: decodeHtmlEntities(postText) }
      : {}),
    ...(image !== undefined ? { image } : {}),
  };
}

function articleSummaryDek(
  item: WpExtractItem,
  documentId: string,
): ArticleImportDocument["summaryDek"] {
  const subtitle = getMetaField(item, "subtitle");
  if (subtitle === undefined) {
    return undefined;
  }
  const blocks = convertWpHtmlToBlocks(
    subtitle,
    derivePortableTextKey(documentId, "summaryDek"),
  );
  return blocks.length > 0 ? blocks : undefined;
}

// The WP Apple News plugin stores checkbox flags as "1"/"0"; the schema keeps
// them as "true"/"false" strings with "" meaning channel default.
function appleNewsFlag(
  item: WpExtractItem,
  metaKey: string,
): "true" | "false" | undefined {
  const value = getMetaField(item, metaKey);
  if (value === "1") {
    return "true";
  }
  if (value === "0") {
    return "false";
  }
  return undefined;
}

function appleNewsSections(item: WpExtractItem): string[] | undefined {
  const parsed = normalizePhpParsedList(
    parsePhpSerializedMetaValue(getMetaField(item, "apple_news_sections")),
  );
  if (parsed === undefined) {
    return undefined;
  }
  const sections = parsed.flatMap((value) =>
    typeof value === "string" && value.length > 0 ? [value] : [],
  );
  return sections.length > 0 ? sections : undefined;
}

function appleNewsPullquotePosition(
  item: WpExtractItem,
): "top" | "middle" | "bottom" | undefined {
  const position = getMetaField(item, "apple_news_pullquote_position");
  return position === "top" || position === "middle" || position === "bottom"
    ? position
    : undefined;
}

function articleAppleNews(
  item: WpExtractItem,
): ArticleImportDocument["appleNews"] {
  const sections = appleNewsSections(item);
  const pullquoteText = getMetaField(item, "apple_news_pullquote");
  const pullquotePosition = appleNewsPullquotePosition(item);
  const isPreview = appleNewsFlag(item, "apple_news_is_preview");
  const isHidden = appleNewsFlag(item, "apple_news_is_hidden");
  const isSponsored = appleNewsFlag(item, "apple_news_is_sponsored");
  const articleId = getMetaField(item, "apple_news_api_id");
  const revision = getMetaField(item, "apple_news_api_revision");
  const shareUrl = getMetaField(item, "apple_news_api_share_url");
  const createdAt = getMetaField(item, "apple_news_api_created_at");
  const modifiedAt = getMetaField(item, "apple_news_api_modified_at");
  const checksum = getMetaField(item, "apple_news_article_checksum");
  const appleNews = {
    // Manually assigned sections must not be overridden by automation rules.
    ...(sections !== undefined
      ? { sections, useAutomationSections: false }
      : {}),
    ...(pullquoteText !== undefined
      ? { pullquoteText: decodeHtmlEntities(pullquoteText) }
      : {}),
    ...(pullquotePosition !== undefined ? { pullquotePosition } : {}),
    ...(isPreview !== undefined ? { isPreview } : {}),
    ...(isHidden !== undefined ? { isHidden } : {}),
    ...(isSponsored !== undefined ? { isSponsored } : {}),
    ...(articleId !== undefined ? { articleId } : {}),
    ...(revision !== undefined ? { revision } : {}),
    ...(shareUrl !== undefined ? { shareUrl } : {}),
    ...(createdAt !== undefined ? { createdAt } : {}),
    ...(modifiedAt !== undefined ? { modifiedAt } : {}),
    ...(checksum !== undefined ? { checksum } : {}),
  };
  return Object.keys(appleNews).length > 0 ? appleNews : undefined;
}

// Magazine references are weak: an article may point at an issue or section
// term that is excluded from the migration (e.g. an unpublished issue).
function articleMagazineIssue(
  item: WpExtractItem,
): ArticleImportDocument["magazineIssue"] {
  const slug = referencePostField(item, "magazineIssue", "post_name");
  if (slug === undefined) {
    return undefined;
  }
  return {
    _type: "reference",
    _ref: deriveDocumentId(ARTICLE_TARGET_CONFIG.magazineIssueNamespace, slug),
    _weak: true,
  };
}

function articleMagazineSection(
  item: WpExtractItem,
): ArticleImportDocument["magazineSection"] {
  for (const row of taxonomyRows(item)) {
    if (row.taxonomy !== "table-of-contents") {
      continue;
    }
    const slug = nonEmptyString(row.slug);
    if (slug === undefined) {
      continue;
    }
    return {
      _type: "reference",
      _ref: deriveDocumentId(
        ARTICLE_TARGET_CONFIG.magazineSectionNamespace,
        slug,
      ),
      _weak: true,
    };
  }
  return undefined;
}

function articleMagazineIssueOrder(item: WpExtractItem): number | undefined {
  const weight = getMetaField(item, "toc_weight");
  if (weight === undefined) {
    return undefined;
  }
  const parsed = Number.parseInt(weight, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

// Related articles reference other migrated articles by slug. The references
// are weak because a related post may itself be excluded from the migration.
function articleRelatedContent(
  item: WpExtractItem,
  documentId: string,
): ArticleImportDocument["relatedContent"] {
  const related = asRecord(getProjectionValue(item, "relatedPosts"));
  const posts = related?.posts;
  if (!Array.isArray(posts)) {
    return undefined;
  }
  const relatedArticles = posts.flatMap((entry) => {
    const post = asRecord(asRecord(entry)?.post);
    const slug = nonEmptyString(post?.post_name);
    if (slug === undefined) {
      return [];
    }
    return [
      {
        _type: "reference" as const,
        _key: derivePortableTextKey(documentId, "relatedContent", slug),
        _ref: deriveDocumentId(ARTICLE_TARGET_CONFIG.documentNamespace, slug),
        _weak: true,
      },
    ];
  });
  if (relatedArticles.length === 0) {
    return undefined;
  }
  return { _type: "relatedContent", relatedArticles };
}

function publicationDateFromItem(item: WpExtractItem): string | undefined {
  const postDate = getPostField(item, "post_date");
  if (postDate === undefined) {
    return undefined;
  }
  // Schema field is `datetime`; extract normalizes MySQL dates to ISO strings.
  if (postDate.includes("T")) {
    return postDate;
  }
  return `${postDate.replace(" ", "T")}.000Z`;
}

function topicReference(
  documentId: string,
  keyPathSegments: string[],
  refId: string,
): ArticleReference {
  return {
    _type: "reference",
    _key: derivePortableTextKey(documentId, "topics", ...keyPathSegments),
    _ref: refId,
  };
}

function dedupeReferencesByRef(
  references: ArticleReference[],
): ArticleReference[] {
  const seenRefs = new Set<string>();
  return references.filter((reference) => {
    if (seenRefs.has(reference._ref)) {
      return false;
    }
    seenRefs.add(reference._ref);
    return true;
  });
}

// Topics come from three independent sources, each mapped through the
// content team's controlled topic list: the WordPress `category` taxonomy
// (`primary-category` ordered first), the WordPress `section` taxonomy (for
// the handful of topics — Articles, Blogs, Videos, Podcasts — the doc
// intentionally lists as both a topic and a section), and the WordPress
// `post_tag` taxonomy, matched against each topic's freeform tag list (a
// single tag can trigger more than one topic).
//
// A category absent from the doc entirely (and not explicitly deprecated) is
// migrated as-is, referencing the passthrough document `topic.transform.ts`
// creates for it. A category the doc promotes to a section, or deprecates
// outright, instead contributes the CSV's fallback topic when one is given
// (e.g. "World" -> "Foreign Affairs & National Security"), or nothing when
// left blank. Freeform tags have no such fallback — they never independently
// created topics before this remap.
// An item left with no topics at all after every source above (e.g. a
// podcast episode, which rarely has a category) falls back to the topic
// matching its own content type (Articles/Videos/Podcasts).
const GENERIC_TOPIC_TITLES = ["Articles", "National Review"];
const genericTopicRefIds = new Set(
  GENERIC_TOPIC_TITLES.map((title) => topicDocumentId(title)),
);

export function articleTopics(
  item: WpExtractItem,
  documentId: string,
  articleType: ArticleTypeValue,
): ArticleReference[] {
  const categoryTopics = orderedTaxonomyRows(
    item,
    "category",
    getMetaField(item, "primary-category"),
  ).flatMap((row) => {
    const name = nonEmptyString(row.name);
    const slug = nonEmptyString(row.slug);
    if (name === undefined || slug === undefined) {
      return [];
    }
    const normalized = normalizeTermName(decodeHtmlEntities(name));
    const mapped = topicRowByOldCategoryName.get(normalized);
    if (mapped !== undefined) {
      return [
        topicReference(
          documentId,
          ["category", slug],
          topicDocumentId(mapped.newTitle),
        ),
      ];
    }
    if (deprecatedCategoryOldNames.has(normalized)) {
      const fallbackTopicTitle =
        deprecatedCategoryFallbackTopicTitleByOldCategoryName.get(normalized) ??
        null;
      return fallbackTopicTitle === null
        ? []
        : [
            topicReference(
              documentId,
              ["category", slug, "deprecated-fallback"],
              topicDocumentId(fallbackTopicTitle),
            ),
          ];
    }
    if (sectionFallbackTopicTitleByOldCategoryName.has(normalized)) {
      const fallbackTopicTitle =
        sectionFallbackTopicTitleByOldCategoryName.get(normalized) ?? null;
      return fallbackTopicTitle === null
        ? []
        : [
            topicReference(
              documentId,
              ["category", slug, "section-fallback"],
              topicDocumentId(fallbackTopicTitle),
            ),
          ];
    }
    return [
      topicReference(
        documentId,
        ["category", slug],
        legacyTopicDocumentId(slug),
      ),
    ];
  });

  const sectionTopics = taxonomyRows(item).flatMap((row) => {
    if (row.taxonomy !== "section") {
      return [];
    }
    const name = nonEmptyString(row.name);
    const slug = nonEmptyString(row.slug);
    if (name === undefined || slug === undefined) {
      return [];
    }
    const mapped = topicRowByOldSectionName.get(
      normalizeTermName(decodeHtmlEntities(name)),
    );
    if (mapped === undefined) {
      return [];
    }
    return [
      topicReference(
        documentId,
        ["section", slug],
        topicDocumentId(mapped.newTitle),
      ),
    ];
  });

  const tagTopics = taxonomyRows(item).flatMap((row) => {
    if (row.taxonomy !== "post_tag") {
      return [];
    }
    const name = nonEmptyString(row.name);
    const slug = nonEmptyString(row.slug);
    if (name === undefined || slug === undefined) {
      return [];
    }
    const matches = topicRowsByFreeformTag.get(
      normalizeTermName(decodeHtmlEntities(name)),
    );
    return (matches ?? []).map((matchedRow) =>
      topicReference(
        documentId,
        ["tag", slug, matchedRow.newTitle],
        topicDocumentId(matchedRow.newTitle),
      ),
    );
  });

  const topics = dedupeReferencesByRef([
    ...categoryTopics,
    ...sectionTopics,
    ...tagTopics,
  ]);

  // "Articles" and "National Review" are catch-all topics shared by the vast
  // majority of articles (content-type and legacy-section fallbacks, not a
  // topical match), which makes them useless once a more specific topic is
  // already present — and expensive for anything that queries by topic.
  const specificTopics = topics.filter(
    (topic) => !genericTopicRefIds.has(topic._ref),
  );
  const preferredTopics = specificTopics.length > 0 ? specificTopics : topics;

  if (preferredTopics.length > 0) {
    return preferredTopics;
  }
  return [
    {
      _type: "reference",
      _key: derivePortableTextKey(documentId, "topics", "fallback"),
      _ref: topicDocumentId(
        FALLBACK_TAXONOMY_TITLE_BY_ARTICLE_TYPE[articleType],
      ),
    },
  ];
}

// Tags come from the WordPress `post_tag` taxonomy, stored inline as the
// `sanity-plugin-tags-v4` shape (label = term name, value/_key = term slug).
export function articleTags(item: WpExtractItem): Tags | undefined {
  const tags = taxonomyRows(item).flatMap((row) => {
    if (row.taxonomy !== "post_tag") {
      return [];
    }
    const slug = nonEmptyString(row.slug);
    const name = nonEmptyString(row.name);
    if (slug === undefined || name === undefined) {
      return [];
    }
    return [
      {
        _type: "tag" as const,
        _key: slug,
        label: decodeHtmlEntities(name),
        value: slug,
      },
    ];
  });
  return tags.length > 0 ? tags : undefined;
}

// Articles without a title or slug can't form a document; returning null skips
// them so the chunk continues instead of failing. A missing hero image is fine
// — the field is left empty.
export function transform(item: WpExtractItem): ArticleImportDocument | null {
  const title = getPostField(item, "post_title");
  const slugCurrent = getPostField(item, "post_name");
  if (title === undefined || slugCurrent === undefined) {
    return null;
  }

  if (hasBlacklistedAuthor(item)) {
    return null;
  }

  const documentId = deriveDocumentId(
    ARTICLE_TARGET_CONFIG.documentNamespace,
    slugCurrent,
  );

  const articleType = articleTypeFromItem(item);
  const heroImage = articleHeroImage(item, title);
  const publicationDate = publicationDateFromItem(item);
  const summaryDek = articleSummaryDek(item, documentId);
  const seoMetadata = articleSeoMetadata(item);

  const featuredVideo =
    articleType === "video" ? featuredVideoEmbed(item) : undefined;
  // Most legacy videos are self-hosted MP4s/JW Player IDs with no schema home
  // yet; the warning keeps the skipped cohort countable per run for backfill.
  if (articleType === "video" && featuredVideo === undefined) {
    console.warn(
      `[article] video article without a featuredVideo source: ${slugCurrent}`,
    );
  }
  const simplecastPodcast =
    articleType === "podcast" ? articleSimplecastPodcast(item) : undefined;
  const podcastSeries =
    articleType === "podcast" ? articlePodcastSeries(item) : undefined;
  const section = articleSection(item, articleType);
  const topics = articleTopics(item, documentId, articleType);
  const accessLevel = articleAccessLevel(item);
  const tags = articleTags(item);
  const socialMedia = articleSocialMedia(item);
  const relatedContent = articleRelatedContent(item, documentId);
  const magazineIssue = articleMagazineIssue(item);
  const magazineSection = articleMagazineSection(item);
  const magazineIssueOrder = articleMagazineIssueOrder(item);
  const appleNews = articleAppleNews(item);
  // WordPress has no template concept; standard articles with a related
  // Magazine Issue map to the Slow template, everything else defaults to Fast.
  const articleTemplate =
    articleType === "article" && magazineIssue !== undefined ? "slow" : "fast";
  const heroStyle = articleTemplate === "slow" ? "slow" : undefined;

  return {
    _type: "article",
    _id: documentId,
    articleType,
    articleTemplate,
    title: decodeHtmlEntities(title),
    slug: createSanitySlug(slugCurrent),
    bodyCopy: articleBodyCopy(item, documentId),
    ...(heroImage !== undefined ? { heroImage } : {}),
    byline: articleByline(item, documentId),
    topics,
    section,
    ...(accessLevel !== undefined ? { accessLevel } : {}),
    ...(tags !== undefined ? { tags } : {}),
    ...(featuredVideo !== undefined ? { featuredVideo } : {}),
    ...(simplecastPodcast !== undefined ? { simplecastPodcast } : {}),
    ...(podcastSeries !== undefined ? { podcastSeries } : {}),
    ...(publicationDate !== undefined ? { publicationDate } : {}),
    ...(summaryDek !== undefined ? { summaryDek } : {}),
    ...(seoMetadata !== undefined ? { seoMetadata } : {}),
    ...(socialMedia !== undefined ? { socialMedia } : {}),
    ...(relatedContent !== undefined ? { relatedContent } : {}),
    ...(heroStyle !== undefined ? { heroStyle } : {}),
    ...(magazineIssue !== undefined ? { magazineIssue } : {}),
    ...(magazineSection !== undefined ? { magazineSection } : {}),
    ...(magazineIssueOrder !== undefined ? { magazineIssueOrder } : {}),
    ...(appleNews !== undefined ? { appleNews } : {}),
  };
}
