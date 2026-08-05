import { describe, expect, it } from "vitest";

import type {
  AppleNewsArticleQueryResult,
  AppleNewsSettingsQueryResult,
} from "@/lib/apple-news/article-query";
import {
  buildAppleNewsExport,
  themeValuesFromDoc,
} from "@/lib/apple-news/build-article-input";

const article = (
  overrides: Partial<NonNullable<AppleNewsArticleQueryResult>> = {},
): NonNullable<AppleNewsArticleQueryResult> => ({
  _id: "article-1",
  _createdAt: "2026-01-01T00:00:00Z",
  _updatedAt: "2026-06-01T00:00:00Z",
  title: "Budget Deal Reached",
  slug: "budget-deal-reached",
  summaryDek: "Lawmakers agree on spending.",
  publicationDate: "2026-05-01T12:00:00Z",
  heroImage: {
    url: "https://cdn.sanity.io/images/p/d/hero.jpg",
    alt: "Capitol",
    caption: "The Capitol at dusk",
  },
  byline: { customByline: null, authors: [{ name: "Jane Smith" }] },
  bodyCopy: [
    {
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text: "Hello world." }],
    },
  ],
  topics: [{ _id: "topic-1" }],
  articleType: "article",
  section: { _id: "section-1", slug: "budget" },
  appleNews: null,
  ...overrides,
});

const settings = (
  overrides: Partial<NonNullable<AppleNewsSettingsQueryResult>> = {},
): AppleNewsSettingsQueryResult => ({
  automationRules: [],
  ...overrides,
});

const SITE_URL = "https://www.example.com";

describe("buildAppleNewsExport", () => {
  it("maps core article fields into the exporter input", () => {
    const build = buildAppleNewsExport({
      article: article(),
      settings: settings(),
      siteUrl: SITE_URL,
    });

    expect(build.article.identifier).toBe("article-1");
    expect(build.article.title).toBe("Budget Deal Reached");
    expect(build.article.canonicalUrl).toBe(
      "https://www.example.com/budget/budget-deal-reached",
    );
    expect(build.article.excerpt).toBe("Lawmakers agree on spending.");
    expect(build.article.intro).toBe("Lawmakers agree on spending.");
    expect(build.article.authors).toEqual(["Jane Smith"]);
    expect(build.article.publishedAt).toBe("2026-05-01T12:00:00Z");
    expect(build.article.cover).toEqual({
      url: "https://cdn.sanity.io/images/p/d/hero.jpg",
      provider: "image",
      caption: "The Capitol at dusk",
    });
  });

  it("applies the last matching prepend rule per field", () => {
    const build = buildAppleNewsExport({
      article: article(),
      settings: settings({
        automationRules: [
          { field: "headline.prepend", value: "Old:", topicId: "topic-1" },
          { field: "headline.prepend", value: "Breaking:", topicId: "topic-1" },
          { field: "headline.prepend", value: "Never:", topicId: "topic-x" },
        ],
      }),
      siteUrl: SITE_URL,
    });

    expect(build.article.title).toBe("Breaking: Budget Deal Reached");
  });

  it("lets an explicit per-article tri-state beat a matching automation rule", () => {
    const build = buildAppleNewsExport({
      article: article({
        appleNews: { isHidden: "false", isPaid: "true" },
      }),
      settings: settings({
        automationRules: [
          { field: "isHidden", value: "true", topicId: "topic-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });

    expect(build.metadataData.isHidden).toBe(false);
    expect(build.metadataData.isPaid).toBe(true);
  });

  it("falls back to automation for a tri-state left on channel default", () => {
    const build = buildAppleNewsExport({
      article: article({ appleNews: { isSponsored: "" } }),
      settings: settings({
        automationRules: [
          { field: "isSponsored", value: "true", sectionId: "section-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });

    expect(build.metadataData.isSponsored).toBe(true);
  });

  it("omits tri-states and maturity rating that are unset everywhere", () => {
    const build = buildAppleNewsExport({
      article: article({
        appleNews: { isHidden: "", isPaid: "", maturityRating: "" },
      }),
      settings: settings(),
      siteUrl: SITE_URL,
    });

    expect(build.metadataData).toEqual({});
  });

  it("includes a non-empty maturity rating", () => {
    const build = buildAppleNewsExport({
      article: article({ appleNews: { maturityRating: "MATURE" } }),
      settings: settings(),
      siteUrl: SITE_URL,
    });

    expect(build.metadataData.maturityRating).toBe("MATURE");
  });

  it("casts custom metadata entries by declared type", () => {
    const build = buildAppleNewsExport({
      article: article({
        appleNews: {
          customMetadata: [
            { key: "author", type: "string", value: "Jane" },
            { key: "isFeatured", type: "boolean", value: "true" },
            { key: "priority", type: "number", value: "7" },
            { key: "keywords", type: "array", value: '["a","b"]' },
            { key: "broken", type: "array", value: "not json" },
            { key: "badNumber", type: "number", value: "seven" },
            { key: "", type: "string", value: "skipped" },
          ],
        },
      }),
      settings: settings(),
      siteUrl: SITE_URL,
    });

    expect(build.metadataData).toEqual({
      author: "Jane",
      isFeatured: true,
      priority: 7,
      keywords: ["a", "b"],
    });
  });

  it("sets contentGenerationType from the last matching rule but lets per-article metadata win", () => {
    const build = buildAppleNewsExport({
      article: article({
        appleNews: {
          customMetadata: [
            { key: "contentGenerationType", type: "string", value: "Manual" },
          ],
        },
      }),
      settings: settings({
        automationRules: [
          { field: "contentGenerationType", value: "AI", topicId: "topic-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });

    expect(build.metadataData.contentGenerationType).toBe("Manual");
  });

  it("uses the automation slug only when the article has no slug of its own", () => {
    const withRuleOnly = buildAppleNewsExport({
      article: article(),
      settings: settings({
        automationRules: [
          { field: "slug.#text#", value: "Politics", topicId: "topic-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });
    const withExplicit = buildAppleNewsExport({
      article: article({ appleNews: { appleNewsSlug: "Opinion" } }),
      settings: settings({
        automationRules: [
          { field: "slug.#text#", value: "Politics", topicId: "topic-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });

    expect(withRuleOnly.options.slugText).toBe("Politics");
    expect(withExplicit.options.slugText).toBe("Opinion");
  });

  it("reports a theme rule override only when no per-article theme is set", () => {
    const ruled = buildAppleNewsExport({
      article: article(),
      settings: settings({
        automationRules: [
          { field: "theme", value: "Dark", topicId: "topic-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });
    const overridden = buildAppleNewsExport({
      article: article({
        appleNews: { themeOverride: { _id: "t", body_size: 20 } },
      }),
      settings: settings({
        automationRules: [
          { field: "theme", value: "Dark", topicId: "topic-1" },
        ],
      }),
      siteUrl: SITE_URL,
    });

    expect(ruled.themeNameOverride).toBe("Dark");
    expect(overridden.themeNameOverride).toBeUndefined();
    expect(overridden.themeValues).toEqual({
      body_size: 20,
      json_templates: {},
    });
  });

  it("prefers the active theme when the article has no override", () => {
    const build = buildAppleNewsExport({
      article: article(),
      settings: settings({
        activeTheme: {
          _id: "theme-1",
          _type: "appleNewsTheme",
          name: "Default",
          body_font: "Georgia",
          json_templates: '{"in_article": {"role": "container"}}',
        },
      }),
      siteUrl: SITE_URL,
    });

    expect(build.themeValues).toEqual({
      name: "Default",
      body_font: "Georgia",
      json_templates: { in_article: { role: "container" } },
    });
  });

  it("maps pull quote and rendering options", () => {
    const build = buildAppleNewsExport({
      article: article({
        appleNews: {
          pullquoteText: "A memorable line",
          pullquotePosition: "bottom",
          useImageComponent: true,
          suppressVideoURL: false,
        },
      }),
      settings: settings(),
      siteUrl: SITE_URL,
    });

    expect(build.options).toEqual({
      pullquoteText: "A memorable line",
      pullquotePosition: "bottom",
      useImageComponent: true,
      suppressVideoURL: false,
    });
  });

  it("uses export setting defaults when the settings document is missing", () => {
    const build = buildAppleNewsExport({
      article: article(),
      settings: null,
      siteUrl: SITE_URL,
    });

    expect(build.settings).toEqual({
      useRemoteImages: true,
      fullBleedImages: false,
      deduplicateCoverMedia: false,
      htmlSupport: true,
      inArticlePosition: 3,
    });
  });

  it("omits the canonical url when the site url is unknown", () => {
    const build = buildAppleNewsExport({
      article: article(),
      settings: settings(),
      siteUrl: "",
    });

    expect(build.article.canonicalUrl).toBeUndefined();
  });
});

describe("themeValuesFromDoc", () => {
  it("strips sanity system keys and parses json templates", () => {
    const values = themeValuesFromDoc({
      _id: "theme-1",
      _type: "appleNewsTheme",
      _rev: "abc",
      body_size: 18,
      json_templates: '{"end_of_article": {"role": "container"}}',
    });

    expect(values).toEqual({
      body_size: 18,
      json_templates: { end_of_article: { role: "container" } },
    });
  });

  it("returns undefined for a missing document", () => {
    expect(themeValuesFromDoc(null)).toBeUndefined();
    expect(themeValuesFromDoc(undefined)).toBeUndefined();
  });
});
