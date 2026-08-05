import { defineField, defineType } from "sanity";

export const featureFlags = defineType({
  type: "object",
  name: "featureFlags",
  title: "Feature Flags",
  fields: [
    defineField({
      type: "recombeeRecommendation",
      name: "homePageRecommendations",
      title: "Home Page Recommendations",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "nonAuthorHubPageRecommendations",
      title: "Non-Author Hub Page Recommendations",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "authorHubPageRecommendations",
      title: "Author Hub Page Recommendations",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "articlePageStandardAndFastRecommendations",
      title: "Article Page Standard & Fast Recommendations",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "userFeedRecommendations",
      title: "User Feed Recommendations",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "userFeedSearch",
      title: "User Feed Search",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "feedRecommendedTopics",
      title: "Feed Recommended Topics",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "feedRecommendedAuthors",
      title: "Feed Recommended Authors",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "feedRecommendedTags",
      title: "Feed Recommended Tags",
    }),
    defineField({
      type: "recombeeRecommendation",
      name: "pdfArticleBundleRecommendations",
      title: "PDF Article Bundle Recommendations",
    }),
    defineField({
      type: "recombeeHighDensityRecommendation",
      name: "slowArticleYouMayAlsoLike",
      title: "Slow Article You May Also Like",
    }),
  ],
});
