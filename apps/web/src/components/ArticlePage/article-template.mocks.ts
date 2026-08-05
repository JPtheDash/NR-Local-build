import { articleBodyValueFixture } from "@/components/ArticleBody/ArticleBody.mocks";

import type { ArticleTemplateArticle } from "./article-template-data";

const relatedArticleFixture = (
  id: string,
  title: string,
): NonNullable<
  NonNullable<ArticleTemplateArticle["relatedContent"]>["relatedArticles"]
>[number] => ({
  _id: id,
  title,
  slug: title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
  articleType: "article",
  section: { slug: "national-review" },
  podcastSeries: null,
  summaryDek: null,
  mobileSummaryDek: null,
  heroImage: {
    alt: `${title} hero image`,
    image: {
      _type: "image",
      asset: { _ref: "image-fixture-1440x720-jpg", _type: "reference" },
      hotspot: null,
      crop: null,
      dimensions: {
        _type: "sanity.imageDimensions",
        width: 1440,
        height: 720,
        aspectRatio: 1440 / 720,
      },
      lqip: null,
    },
  },
  byline: {
    authors: [
      {
        _id: `${id}-author`,
        firstName: "Jay",
        middleName: null,
        lastName: "Nordlinger",
        displayNameByline: null,
        slug: "jay-nordlinger",
        headshot: null,
      },
    ],
  },
  topics: [{ title: "Foreign Policy" }],
});

export const articleFixture: ArticleTemplateArticle = {
  _id: "article-fixture-1",
  articleType: "article",
  articleTemplate: "slow",
  heroStyle: "immersive",
  title: "Strengthen NATO, Don't Wreck It",
  slug: "strengthen-nato-dont-wreck-it",
  heroImage: {
    alt: "A crowd gathers at a campaign rally as the sun sets.",
    image: {
      _type: "image",
      asset: { _ref: "image-fixture-1440x720-jpg", _type: "reference" },
      hotspot: null,
      crop: null,
      dimensions: {
        _type: "sanity.imageDimensions",
        width: 1440,
        height: 720,
        aspectRatio: 1440 / 720,
      },
      lqip: null,
    },
  },
  heroImageUrl: null,
  heroImageCaption: "A crowd gathers at a campaign rally as the sun sets.",
  featuredVideo: null,
  publicationDate: "2026-02-25T10:10:00Z",
  readingTime: 8,
  isArchivalContent: false,
  accessLevel: null,
  authors: [
    {
      _id: "person-1",
      displayNameByline: "Rebeccah Heinrichs",
      firstName: "Rebeccah",
      middleName: null,
      lastName: "Heinrichs",
      slug: "rebeccah-heinrichs",
      headshot: null,
      shortBio: [
        {
          _type: "block",
          _key: "bio-1",
          style: "normal",
          markDefs: [],
          children: [
            {
              _type: "span",
              _key: "bio-1-span",
              marks: [],
              text: "Rebeccah Heinrichs is a senior fellow at Hudson Institute, where she specializes in nuclear deterrence and missile defense.",
            },
          ],
        },
      ],
    },
  ],
  customByline: null,
  summaryDek:
    "World Cup tourists are discovering the little secret of American abundance. We plan to keep sharing and defending it for a long time to come.",
  mobileSummaryDek: "",
  extendedDek: "",
  whyThisMatters: [
    {
      _type: "block",
      _key: "wtm-1",
      style: "normal",
      children: [
        {
          _type: "span",
          _key: "wtm-1-span",
          text: "Trump's and Biden's apparent ratings before and after",
          marks: [],
        },
      ],
      markDefs: [],
    },
    {
      _type: "block",
      _key: "wtm-2",
      style: "normal",
      children: [
        {
          _type: "span",
          _key: "wtm-2-span",
          text: "Approving trends before and after key events",
          marks: [],
        },
      ],
      markDefs: [],
    },
  ],
  topics: [
    {
      _id: "topic-1",
      title: "Foreign Policy",
      slug: "foreign-policy",
      parentSlug: null,
    },
  ],
  tags: [
    { label: "NATO", value: "nato" },
    { label: "Election Integrity", value: "election-integrity" },
  ],
  section: {
    _id: "section-1",
    title: "National Review",
    slug: "national-review",
  },
  podcastSeries: null,
  seoMetadata: null,
  pdfDownloadUrl: null,
  pdfDownloadFileName: null,
  simplecastEpisodeId: null,
  simplecastMp3Url: null,
  bodyCopy: articleBodyValueFixture,
  magazineIssue: {
    title: "April 2026",
    slug: "april-2026",
    coverImage: {
      alt: "April 2026 issue cover",
      image: {
        _type: "image",
        asset: { _ref: "image-fixture-720x960-jpg", _type: "reference" },
        hotspot: null,
        crop: null,
        dimensions: {
          _type: "sanity.imageDimensions",
          width: 720,
          height: 960,
          aspectRatio: 720 / 960,
        },
        lqip: null,
      },
    },
  },
  relatedContent: {
    relatedArticles: [
      relatedArticleFixture("related-1", "The Case for Missile Defense"),
      relatedArticleFixture("related-2", "Why Alliances Still Matter"),
      relatedArticleFixture("related-3", "Reading the Room at NATO"),
    ],
  },
};
