"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { Avatar } from "@/components/Avatar/Avatar";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";

export type AuthorHubListCardProps = Readonly<{
  authorId: string;
  name: string;
  href: string;
  firstName?: string;
  lastName?: string;
  shortBio?: string;
  image?: Pick<ImageProps, "src">;
  className?: string;
}>;

export const AuthorHubListCard = ({
  authorId,
  name,
  href,
  firstName,
  lastName,
  shortBio,
  image,
  className,
}: AuthorHubListCardProps) => {
  const { t } = useT("author-hub");

  return (
    <article
      className={cn(
        "border-border-base-primary rounded-base flex w-full items-start gap-4 border border-solid p-6 md:items-center",
        className,
      )}
      data-testid="author-hub-list-card"
    >
      <Avatar
        decorative
        className="border-border-base-primary size-15 shrink-0 border border-solid md:size-25"
        firstName={firstName}
        lastName={lastName}
        sizes="(max-width: 767px) 60px, 100px"
        src={image?.src}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-2">
        <div className="flex items-center justify-between gap-4">
          <p className="body-xs-regular text-text-base-secondary">
            {t("eyebrow")}
          </p>
          <FollowButton
            name={name}
            size="sm"
            targetId={authorId}
            targetType="author"
          />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="heading-xs-regular md:heading-sm-regular">
            <Link className="focus-ring hover:underline" href={href}>
              {name}
            </Link>
          </h2>
          {shortBio ? (
            <p className="body-xs-regular text-text-base-secondary">
              {shortBio}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
};

AuthorHubListCard.displayName = "AuthorHubListCard";
