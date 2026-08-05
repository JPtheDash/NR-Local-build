import type {
  AppleNewsArticleInput,
  AppleNewsCover,
  AppleNewsExportOptions,
  AppleNewsExportSettings,
} from "@nr/sanity/lib/apple-news/exporter/input-types";
import { APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS } from "@nr/sanity/lib/apple-news/exporter/input-types";
import { isPlainObject } from "@nr/sanity/lib/apple-news/plain-object";
import type { AppleNewsThemeValues } from "@nr/sanity/lib/apple-news/theme-types";

import type {
  AppleNewsArticleFieldValue,
  AppleNewsArticleQueryResult,
  AppleNewsAutomationRule,
  AppleNewsCustomMetadataEntry,
  AppleNewsSettingsQueryResult,
} from "@/lib/apple-news/article-query";
import { ruleMatchesArticle } from "@/lib/apple-news/resolve-sections";
import { buildArticleUrl } from "@/lib/articles/article-url";

type ArticleDoc = NonNullable<AppleNewsArticleQueryResult>;

export type AppleNewsExportBuild = {
  article: AppleNewsArticleInput;
  options: AppleNewsExportOptions;
  settings: AppleNewsExportSettings;
  metadataData: Record<string, unknown>;
  themeValues: Partial<AppleNewsThemeValues> | undefined;
  themeNameOverride: string | undefined;
  topicIds: string[];
  sectionId: string | undefined;
};

type RuleContext = {
  rules: AppleNewsAutomationRule[];
  topicIds: string[];
  sectionId: string | undefined;
};

const nonEmpty = (value: string | null | undefined): string | undefined =>
  value === "" || value == null ? undefined : value;

const parseJsonTemplates = (value: unknown): Record<string, unknown> => {
  if (typeof value !== "string" || value.trim() === "") {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return isPlainObject(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

export const themeValuesFromDoc = (
  doc: Record<string, unknown> | null | undefined,
): Partial<AppleNewsThemeValues> | undefined => {
  if (doc == null) {
    return undefined;
  }
  const values = Object.fromEntries(
    Object.entries(doc).filter(([key]) => !key.startsWith("_")),
  );
  values.json_templates = parseJsonTemplates(doc.json_templates);
  return values;
};

const lastMatchingRuleValue = (
  { rules, topicIds, sectionId }: RuleContext,
  field: string,
): string | undefined => {
  const value = rules.findLast(
    (rule) =>
      rule.field === field &&
      nonEmpty(rule.value) !== undefined &&
      ruleMatchesArticle(rule, topicIds, sectionId),
  )?.value;
  return value ?? undefined;
};

const resolveTriState = (
  explicit: string | null | undefined,
  ruleValue: string | undefined,
): boolean | undefined => {
  if (explicit === "true") {
    return true;
  }
  if (explicit === "false") {
    return false;
  }
  return ruleValue === undefined ? undefined : ruleValue === "true";
};

const castCustomMetadataValue = (
  type: string | null | undefined,
  value: string | null | undefined,
): unknown => {
  switch (type) {
    case "boolean": {
      return value === "true";
    }
    case "number": {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    case "array": {
      try {
        const parsed: unknown = JSON.parse(value ?? "");
        return Array.isArray(parsed) ? parsed : undefined;
      } catch {
        return undefined;
      }
    }
    default: {
      return value ?? "";
    }
  }
};

const customMetadataEntries = (
  entries: AppleNewsCustomMetadataEntry[] | null | undefined,
): [string, unknown][] =>
  (entries ?? []).flatMap((entry) => {
    if (nonEmpty(entry.key) === undefined) {
      return [];
    }
    const value = castCustomMetadataValue(entry.type, entry.value);
    if (value === undefined) {
      return [];
    }
    const pair: [string, unknown] = [entry.key ?? "", value];
    return [pair];
  });

const buildCover = (
  heroImage: ArticleDoc["heroImage"],
): AppleNewsCover | undefined => {
  const url = nonEmpty(heroImage?.url);
  if (url === undefined) {
    return undefined;
  }
  const caption = nonEmpty(heroImage?.caption);
  return {
    url,
    provider: "image",
    ...(caption === undefined ? {} : { caption }),
  };
};

const TRI_STATE_ACCESSORS: [
  string,
  (value: AppleNewsArticleFieldValue) => string | null | undefined,
][] = [
  ["isHidden", (value) => value.isHidden],
  ["isPaid", (value) => value.isPaid],
  ["isPreview", (value) => value.isPreview],
  ["isSponsored", (value) => value.isSponsored],
];

const buildMetadataData = (
  appleNews: AppleNewsArticleFieldValue | null | undefined,
  context: RuleContext,
): Record<string, unknown> => {
  const contentGenerationType = lastMatchingRuleValue(
    context,
    "contentGenerationType",
  );
  const triStates = TRI_STATE_ACCESSORS.flatMap(([field, read]) => {
    const resolved = resolveTriState(
      appleNews == null ? undefined : read(appleNews),
      lastMatchingRuleValue(context, field),
    );
    if (resolved === undefined) {
      return [];
    }
    const pair: [string, unknown] = [field, resolved];
    return [pair];
  });
  const maturityRating = nonEmpty(appleNews?.maturityRating);
  return {
    ...(contentGenerationType === undefined ? {} : { contentGenerationType }),
    ...Object.fromEntries(customMetadataEntries(appleNews?.customMetadata)),
    ...Object.fromEntries(triStates),
    ...(maturityRating === undefined ? {} : { maturityRating }),
  };
};

const buildTitle = (title: string, context: RuleContext): string => {
  const headlinePrepend = lastMatchingRuleValue(context, "headline.prepend");
  const titlePrepend = lastMatchingRuleValue(context, "title.prepend");
  const withHeadline =
    headlinePrepend === undefined ? title : `${headlinePrepend} ${title}`;
  return titlePrepend === undefined
    ? withHeadline
    : `${titlePrepend} ${withHeadline}`;
};

const buildOptions = (
  appleNews: AppleNewsArticleFieldValue | null | undefined,
  context: RuleContext,
): AppleNewsExportOptions => {
  const slugText =
    nonEmpty(appleNews?.appleNewsSlug) ??
    lastMatchingRuleValue(context, "slug.#text#");
  const pullquoteText = nonEmpty(appleNews?.pullquoteText);
  return {
    ...(slugText === undefined ? {} : { slugText }),
    ...(pullquoteText === undefined ? {} : { pullquoteText }),
    ...(appleNews?.pullquotePosition == null
      ? {}
      : { pullquotePosition: appleNews.pullquotePosition }),
    ...(appleNews?.useImageComponent == null
      ? {}
      : { useImageComponent: appleNews.useImageComponent }),
    ...(appleNews?.suppressVideoURL == null
      ? {}
      : { suppressVideoURL: appleNews.suppressVideoURL }),
  };
};

const buildExportSettings = (
  settings: AppleNewsSettingsQueryResult,
): AppleNewsExportSettings => ({
  useRemoteImages:
    settings?.useRemoteImages ??
    APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS.useRemoteImages,
  fullBleedImages:
    settings?.fullBleedImages ??
    APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS.fullBleedImages,
  deduplicateCoverMedia:
    settings?.deduplicateCoverMedia ??
    APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS.deduplicateCoverMedia,
  htmlSupport:
    settings?.htmlSupport ?? APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS.htmlSupport,
  inArticlePosition:
    settings?.inArticlePosition ??
    APPLE_NEWS_EXPORT_SETTINGS_DEFAULTS.inArticlePosition,
});

const buildCanonicalUrl = (
  siteUrl: string,
  article: ArticleDoc,
): string | undefined => {
  const slugValue = nonEmpty(article.slug);
  if (
    slugValue === undefined ||
    nonEmpty(siteUrl.replace(/\/$/, "")) === undefined
  ) {
    return undefined;
  }
  return (
    buildArticleUrl(siteUrl, {
      articleType: article.articleType,
      slug: slugValue,
      sectionSlug: article.section?.slug,
      podcastSeriesSlug: article.podcastSeries?.slug,
    }) ?? undefined
  );
};

const buildArticleInput = (
  article: ArticleDoc,
  context: RuleContext,
  siteUrl: string,
): AppleNewsArticleInput => {
  const canonicalUrl = buildCanonicalUrl(siteUrl, article);
  const summaryDek = nonEmpty(article.summaryDek);
  const customByline = nonEmpty(article.byline?.customByline);
  const cover = buildCover(article.heroImage);
  const authors = (article.byline?.authors ?? []).flatMap((author) => {
    const name = nonEmpty(author?.name);
    return name === undefined ? [] : [name];
  });
  return {
    identifier: article._id,
    title: buildTitle(article.title ?? "", context),
    ...(canonicalUrl === undefined ? {} : { canonicalUrl }),
    ...(summaryDek === undefined
      ? {}
      : { excerpt: summaryDek, intro: summaryDek }),
    authors,
    ...(customByline === undefined ? {} : { customByline }),
    ...(article.publicationDate == null
      ? {}
      : { publishedAt: article.publicationDate }),
    createdAt: article._createdAt,
    modifiedAt: article._updatedAt,
    ...(cover === undefined ? {} : { cover }),
    body: article.bodyCopy ?? [],
  };
};

export const buildAppleNewsExport = ({
  article,
  settings,
  siteUrl,
}: {
  article: ArticleDoc;
  settings: AppleNewsSettingsQueryResult;
  siteUrl: string;
}): AppleNewsExportBuild => {
  const context: RuleContext = {
    rules: settings?.automationRules ?? [],
    topicIds: (article.topics ?? []).flatMap((topic) =>
      topic?._id == null ? [] : [topic._id],
    ),
    sectionId: article.section?._id ?? undefined,
  };
  const themeOverrideValues = themeValuesFromDoc(
    article.appleNews?.themeOverride,
  );
  return {
    article: buildArticleInput(article, context, siteUrl),
    options: buildOptions(article.appleNews, context),
    settings: buildExportSettings(settings),
    metadataData: buildMetadataData(article.appleNews, context),
    themeValues:
      themeOverrideValues ?? themeValuesFromDoc(settings?.activeTheme),
    themeNameOverride:
      themeOverrideValues === undefined
        ? lastMatchingRuleValue(context, "theme")
        : undefined,
    topicIds: context.topicIds,
    sectionId: context.sectionId,
  };
};
