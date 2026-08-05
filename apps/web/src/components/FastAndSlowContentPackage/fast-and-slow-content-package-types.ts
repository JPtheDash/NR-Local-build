import type { CardComponentProps } from "@/components/Card/Card";
import type { ImageProps } from "@/components/Image/Image";
import type { RecommendedArticles } from "@/lib/recombee/recommended-article";

type CardArticleHref = NonNullable<CardComponentProps["link"]>["href"];

export type FastAndSlowMagazineArticle = Readonly<
  Required<Pick<CardComponentProps, "title" | "image">> &
    Pick<CardComponentProps, "authors"> & {
      href: CardArticleHref;
    }
>;

export type FastAndSlowMagazineIssue = Readonly<{
  coverImage: ImageProps;
  isLatestIssue: boolean;
  issueDate: string;
  href: CardArticleHref;
  showViewIssueButton: boolean;
}>;

export type FastAndSlowArticleTriple = readonly [
  FastAndSlowMagazineArticle,
  FastAndSlowMagazineArticle,
  FastAndSlowMagazineArticle,
];

// The recommended column renders the data-layer's recommended-article contract.
export type FastAndSlowRecommendedArticles = RecommendedArticles;

export type FastAndSlowArchiveColumn =
  | Readonly<{
      layout: "issueAndArticle";
      magazineIssues: readonly [FastAndSlowMagazineIssue];
      magazineArticles: readonly [FastAndSlowMagazineArticle];
    }>
  | Readonly<{
      layout: "twoIssues";
      magazineIssues: readonly [
        FastAndSlowMagazineIssue,
        FastAndSlowMagazineIssue,
      ];
      magazineArticles: readonly [];
    }>
  | Readonly<{
      layout: "twoArticles";
      magazineIssues: readonly [];
      magazineArticles: readonly [
        FastAndSlowMagazineArticle,
        FastAndSlowMagazineArticle,
      ];
    }>;

export type FastAndSlowContentPackageContent = Readonly<{
  magazineIssues: readonly FastAndSlowMagazineIssue[];
  magazineArticles: readonly FastAndSlowMagazineArticle[];
  cornerArticles?: FastAndSlowArticleTriple;
  recommendedArticles: FastAndSlowRecommendedArticles;
}>;
