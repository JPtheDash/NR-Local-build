import type {
  FastAndSlowArchiveColumn,
  FastAndSlowMagazineArticle,
  FastAndSlowMagazineIssue,
} from "@/components/FastAndSlowContentPackage/fast-and-slow-content-package-types";

type ResolveArchiveColumnInput = Readonly<{
  magazineIssues: readonly FastAndSlowMagazineIssue[];
  magazineArticles: readonly FastAndSlowMagazineArticle[];
}>;

export const resolveFastAndSlowArchiveColumn = ({
  magazineIssues,
  magazineArticles,
}: ResolveArchiveColumnInput): FastAndSlowArchiveColumn => {
  if (magazineIssues.length === 1 && magazineArticles.length === 1) {
    return {
      layout: "issueAndArticle",
      magazineIssues: [magazineIssues[0]],
      magazineArticles: [magazineArticles[0]],
    };
  }

  if (magazineIssues.length === 2 && magazineArticles.length === 0) {
    return {
      layout: "twoIssues",
      magazineIssues: [magazineIssues[0], magazineIssues[1]],
      magazineArticles: [],
    };
  }

  if (magazineIssues.length === 0 && magazineArticles.length === 2) {
    return {
      layout: "twoArticles",
      magazineIssues: [],
      magazineArticles: [magazineArticles[0], magazineArticles[1]],
    };
  }

  throw new Error(
    "FastAndSlowContentPackage archive column requires 1 issue and 1 article, 2 issues, or 2 articles.",
  );
};
