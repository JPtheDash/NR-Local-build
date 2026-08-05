import { Fragment, useId } from "react";

import { Card } from "@/components/Card/Card";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type {
  Topic,
  TopicListArticle,
  TopicListContentPackageProps,
} from "@/components/TopicListContentPackage/topic-list-content-package-types";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

type TopicListArticleCardProps = Readonly<{
  article: TopicListArticle;
  className?: string;
  showImage?: boolean;
  size: "md" | "sm" | "xs";
}>;

const TopicListArticleCard = ({
  article,
  className,
  showImage = false,
  size,
}: TopicListArticleCardProps) => (
  <Card
    authors={article.authors}
    className={className}
    eyebrow={article.eyebrow}
    image={
      showImage && article.image
        ? {
            ...article.image,
            className: cn("rounded-sm", article.image.className),
          }
        : undefined
    }
    link={article.link}
    size={size}
    title={article.title}
  />
);

type TopicListArticleListProps = Readonly<{
  articles: readonly TopicListArticle[];
  size: "sm" | "xs";
}>;

const TopicListArticleList = ({
  articles,
  size,
}: TopicListArticleListProps) => (
  <ul className="m-0 flex min-w-0 list-none flex-col gap-4 p-0" role="list">
    {articles.map((article, index) => (
      <Fragment key={article.title}>
        {index > 0 ? (
          <li aria-hidden="true">
            <Separator decorative orientation="horizontal" />
          </li>
        ) : null}
        <li>
          <TopicListArticleCard
            article={article}
            className={"flex-col gap-3"}
            size={size}
          />
        </li>
      </Fragment>
    ))}
  </ul>
);

type TopicListTopicBlockProps = Readonly<{
  topic: Topic;
}>;

const TopicListTopicBlock = ({ topic }: TopicListTopicBlockProps) => {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex w-full min-w-0 flex-col gap-6"
    >
      <SectionHeader headingId={headingId} label={topic.title} size="lg" />
      <div className="hidden w-full min-w-0 items-start gap-10 lg:flex">
        <div className="min-w-0 flex-1">
          <TopicListArticleCard
            article={topic.primary}
            className={"flex-col gap-4"}
            showImage
            size="md"
          />
        </div>
        <div className="min-w-0 flex-1">
          <TopicListArticleList articles={topic.secondary} size="sm" />
        </div>
      </div>
      <div className="flex w-full min-w-0 flex-col gap-6 lg:hidden">
        <TopicListArticleCard article={topic.primary} size="md" />
        <Separator decorative orientation="horizontal" />
        <TopicListArticleList articles={topic.secondary} size="xs" />
      </div>
    </section>
  );
};

const ResponsiveSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

export const TopicListContentPackage = ({
  className,
  ref,
  topSpacing = true,
  topics,
  ...rest
}: TopicListContentPackageProps) => {
  const columnMidpoint = Math.ceil(topics.length / 2);

  return (
    <section
      ref={ref}
      className={cn("grid-standard bg-bg-base-primary", className)}
      {...rest}
    >
      {topSpacing && <ResponsiveSpacer />}
      <div className="col-span-12 flex w-full min-w-0 flex-col gap-6 lg:block lg:columns-2 lg:gap-(--grid-gutter) lg:[column-rule:1px_solid_var(--color-border-separator-default)]">
        {topics.map((topic, index) => (
          <div
            key={topic.primary.title}
            className="break-inside-avoid lg:mb-10 lg:last:mb-0"
          >
            <TopicListTopicBlock topic={topic} />
            {index !== columnMidpoint - 1 && index < topics.length - 1 && (
              <Separator
                className="mt-6 lg:mt-10"
                decorative
                orientation="horizontal"
              />
            )}
          </div>
        ))}
      </div>
      <ResponsiveSpacer />
    </section>
  );
};

TopicListContentPackage.displayName = "TopicListContentPackage";
