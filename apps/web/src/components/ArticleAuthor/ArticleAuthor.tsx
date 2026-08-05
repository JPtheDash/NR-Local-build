"use client";

import type {
  PortableTextComponents,
  PortableTextProps,
} from "@portabletext/react";
import { PortableText } from "@portabletext/react";
import type { SanityImageSource } from "@sanity/image-url";
import { useT } from "next-i18next/client";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { FollowButtonSkeleton } from "@/components/FollowButton/FollowButtonSkeleton";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";
import { useFollow } from "@/hooks/use-follow";

export type ArticleAuthorBio = Extract<
  NonNullable<PortableTextProps["value"]>,
  readonly unknown[]
>;

export type ArticleAuthorProps = Readonly<{
  firstName: string | undefined;
  lastName: string | undefined;
  name: string;
  href: string;
  bio?: ArticleAuthorBio;
  image?: SanityImageSource;
  src?: ImageProps["src"];
  className?: string;
  id: string;
}>;

const bioPortableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="body-xs-regular text-text-base-secondary w-full">
        {children}
      </p>
    ),
  },
};

const AuthorFollowButton = ({
  id,
  name,
}: Readonly<{ id: string; name: string }>) => {
  const { t } = useT("article-author");
  const { isFollowed, toggleFollowed } = useFollow("author", id);

  return (
    <Button
      aria-label={t(isFollowed ? "unfollowAuthor" : "followAuthor", { name })}
      aria-pressed={isFollowed}
      onClick={toggleFollowed}
      size="sm"
      variant={isFollowed ? "secondary" : "promotional"}
    >
      {t(isFollowed ? "following" : "follow")}
    </Button>
  );
};

export const ArticleAuthor = ({
  firstName,
  lastName,
  name,
  href,
  bio,
  image,
  src,
  className,
  id,
}: ArticleAuthorProps) => {
  const { t } = useT("article-author");

  return (
    <div
      className={cn(
        "border-border-base-primary rounded-base flex flex-col items-start gap-6 border border-solid p-6",
        className,
      )}
      data-testid="author-highlight"
    >
      <div className="flex w-full items-start gap-4 md:items-center">
        <Avatar
          alt={name}
          className="border-border-base-primary size-15 border border-solid md:size-25 [&>span]:text-[1.25rem] md:[&>span]:text-[2rem]"
          image={image}
          sizes="(max-width: 767px) 60px, 100px"
          src={src}
          firstName={firstName}
          lastName={lastName}
        />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3 md:gap-2">
          <div className="flex w-full items-center justify-between">
            <p className="body-xs-regular text-text-base-secondary">
              {t("heading")}
            </p>
            <Suspense fallback={<FollowButtonSkeleton />}>
              <AuthorFollowButton id={id} name={name} />
            </Suspense>
          </div>
          <div className="flex w-full flex-col items-start gap-1">
            <p className="heading-xs-regular md:heading-sm-regular w-full">
              <Link href={href}>{name}</Link>
            </p>
            {bio && (
              <PortableText
                components={bioPortableTextComponents}
                value={bio}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

ArticleAuthor.displayName = "ArticleAuthor";
