import { buildMagazineIssuePath } from "@nr/sanity/lib/urls/build-magazine-issue-path";
import { getT } from "next-i18next/server";

import type { ArticleTemplateArticle } from "@/components/ArticlePage/article-template-data";
import { MagazineGroupDisplay } from "@/components/MagazineGroup/MagazineGroupDisplay";
import { sanityImageToProps } from "@/sanity/image";

export type MagazineIssue = NonNullable<
  ArticleTemplateArticle["magazineIssue"]
>;

type MagazineGroupProps = Readonly<{
  magazineIssue: MagazineIssue;
  className?: string;
}>;

export const MagazineGroup = async ({
  magazineIssue,
  className,
}: MagazineGroupProps) => {
  const { t } = await getT("article", { lng: "en" });

  const { title, slug, coverImage } = magazineIssue;

  if (!title || !slug) {
    return null;
  }

  const coverImageProps = sanityImageToProps(coverImage, {
    width: 720,
    height: 960,
  });

  if (!coverImageProps) {
    return null;
  }

  const issueHref = buildMagazineIssuePath(slug);
  if (!issueHref) {
    return null;
  }

  return (
    <MagazineGroupDisplay
      className={className}
      headingLabel={t("inThisIssueHeading")}
      coverImage={coverImageProps}
      issueTitle={title}
      issueHref={issueHref}
      ctaLabel={t("viewTheIssueCta")}
    />
  );
};
