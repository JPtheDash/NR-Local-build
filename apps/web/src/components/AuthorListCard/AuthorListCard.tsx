"use client";

import type { ComponentProps, MouseEventHandler } from "react";
import { Fragment } from "react";

import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { MicIcon } from "@/components/icons/mic";
import type { ImageProps } from "@/components/Image/Image";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";
import type { LinkProps } from "next/link";
import Link from "next/link";

type AuthorListCardSize = "lg" | "sm";

const defaultAuthorListCardSize: AuthorListCardSize = "lg";

export type AuthorListCardArticle = {
  id: string;
  image?: ImageProps;
  link: LinkProps;
  title: string;
};

export type AuthorListCardPodcast = {
  label: string;
  link: LinkProps;
};

export type AuthorListCardProps = Readonly<
  ComponentProps<"article"> & {
    articles: AuthorListCardArticle[];
    featured?: boolean;
    headingAs?: SemanticHeadingTag;
    image?: ImageProps;
    link: LinkProps;
    name: string;
    onFollowClick?: MouseEventHandler<HTMLButtonElement>;
    podcast?: AuthorListCardPodcast;
    size?: AuthorListCardSize;
  }
>;

const splitName = (name: string): { firstName: string; lastName: string } => {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? "",
    lastName: parts.length > 1 ? (parts.at(-1) ?? "") : "",
  };
};

type AuthorListCardEmphasis = Readonly<{
  size: AuthorListCardSize;
  featured: boolean;
}>;

const resolveRootClassName = ({ size, featured }: AuthorListCardEmphasis) =>
  cn(
    "bg-bg-base-tertiary rounded-base relative flex w-full flex-col items-center gap-6 p-6 transition-all duration-300",
    size === "lg" && "md:pt-10",
    featured &&
      "md:z-10 md:pt-6 md:shadow-[0_2px_4px_-2px_var(--box-shadow-md),0_4px_4px_0_var(--box-shadow-md)]",
  );

const resolveAvatarClassName = ({ size, featured }: AuthorListCardEmphasis) =>
  cn(
    "size-25 transition-all duration-300",
    size === "lg" && "md:size-[8.563rem]",
    featured && "md:size-[11.688rem]",
  );

const resolveAvatarSizes = (size: AuthorListCardSize) =>
  size === "lg" ? "(max-width: 767px) 100px, 187px" : "100px";

const resolveArticleTitleClassName = (featured: boolean) =>
  cn(
    "transition-all duration-300 group-hover/card-link:underline",
    featured
      ? "md:heading-sm-regular heading-xs-regular"
      : "heading-xs-regular",
  );

export const AuthorListCard = ({
  articles,
  className,
  featured = false,
  headingAs: HeadingTag = "h2",
  image,
  link,
  name,
  onFollowClick,
  podcast,
  ref,
  size = defaultAuthorListCardSize,
  ...props
}: AuthorListCardProps) => {
  const { t } = useT("author-list-card");
  const { t: tFollow } = useT("follows");
  const { firstName, lastName } = splitName(name);
  const articleTitleClassName = resolveArticleTitleClassName(featured);

  return (
    <article
      ref={ref}
      className={cn(resolveRootClassName({ size, featured }), className)}
      data-testid="author-list-card-root"
      {...props}
    >
      <div className="flex w-full flex-col items-center gap-4">
        <div className="flex flex-col items-center">
          <span aria-hidden="true">
            <Avatar
              alt={image?.alt}
              className={resolveAvatarClassName({ size, featured })}
              firstName={firstName}
              lastName={lastName}
              sizes={image?.sizes ?? resolveAvatarSizes(size)}
              src={image?.src}
            />
          </span>
          <Button
            aria-label={tFollow("followTarget", { name })}
            className="relative -mt-3.5"
            onClick={onFollowClick}
            size="md"
            variant="promotional"
          >
            {tFollow("follow")}
          </Button>
        </div>
        <div className="flex w-full flex-col items-center gap-1">
          <HeadingTag className="heading-md-regular text-center">
            <Link {...link} className="focus-ring hover:underline">
              {name}
            </Link>
          </HeadingTag>
          {podcast ? (
            <Button asChild leftIcon={<MicIcon />} size="sm" variant="tertiary">
              <Link {...podcast.link}>{podcast.label}</Link>
            </Button>
          ) : (
            <Button
              aria-hidden="true"
              className="invisible"
              data-testid="author-list-card-podcast-placeholder"
              leftIcon={<MicIcon />}
              size="sm"
              tabIndex={-1}
              variant="tertiary"
            >
              {/* Zero-width space keeps the empty label's line box, so this
                  placeholder is exactly as tall as a real podcast link. */}
              {"​"}
            </Button>
          )}
        </div>
      </div>
      <div className="flex w-full flex-col items-center gap-4">
        <div className="flex w-full flex-col gap-4">
          <Separator />
          {articles.map((article) => (
            <Fragment key={article.id}>
              <Card
                className="gap-3"
                image={article.image}
                link={article.link}
                reverse
                size="sm"
                title={article.title}
                titleClassName={articleTitleClassName}
                variant="image"
              />
              <Separator />
            </Fragment>
          ))}
        </div>
        <Button asChild size={featured ? "md" : "sm"} variant="tertiary">
          <Link {...link}>{t("moreArticles")}</Link>
        </Button>
      </div>
    </article>
  );
};

AuthorListCard.displayName = "AuthorListCard";
