"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import Link from "next/link";

import { ArticleListCardActions } from "@/components/ArticleListCard/ArticleListCardActions";
import { ArticleListCardDek } from "@/components/ArticleListCard/ArticleListCardDek";
import { ArticleListCardMeta } from "@/components/ArticleListCard/ArticleListCardMeta";
import { Eyebrow } from "@/components/Eyebrow/Eyebrow";
import { Image } from "@/components/Image/Image";
import type {
  ContentHitAuthor,
  ContentHitImage,
} from "@/lib/content-search/types";
import { formatRelativeTime } from "@/lib/format-relative-time";

export type ArticleListCardProps = Readonly<{
  articleId: string;
  title: string;
  href: string;
  eyebrow?: string;
  dek?: string;
  expandedDek?: string;
  image?: ContentHitImage;
  authors: ContentHitAuthor[];
  publishedAt?: string;
  size?: "lg" | "sm";
  actionsSlot?: ReactNode;
  /** Replaces the dek paragraph — the expandable card's excerpt + toggle. */
  dekSlot?: ReactNode;
  /** Full-width region below the card — the expandable card's article body. */
  bodySlot?: ReactNode;
  onNavigate?: () => void;
}>;

const toBlurProps = (image: ContentHitImage) =>
  image.blurDataURL
    ? { blurDataURL: image.blurDataURL, placeholder: "blur" as const }
    : {};

export const ArticleListCard = ({
  articleId,
  title,
  href,
  eyebrow,
  dek,
  expandedDek,
  image,
  authors,
  publishedAt,
  size = "lg",
  actionsSlot,
  dekSlot,
  bodySlot,
  onNavigate,
}: ArticleListCardProps) => {
  // Captured once per mount so re-renders don't reflow the timestamp label.
  const [now] = useState(() => new Date());
  const relativeTime = publishedAt
    ? formatRelativeTime(publishedAt, now)
    : undefined;
  const actions =
    actionsSlot === undefined ? (
      <ArticleListCardActions articleId={articleId} title={title} href={href} />
    ) : (
      actionsSlot
    );
  const titleLink = (
    <Link href={href} className="hover:underline" onClick={onNavigate}>
      {title}
    </Link>
  );

  const dekBlock =
    dekSlot ??
    (dek ? <ArticleListCardDek dek={dek} expandedDek={expandedDek} /> : null);

  if (size === "sm") {
    return (
      <article className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <h3 className="heading-sm-regular">{titleLink}</h3>
          </div>
          {image ? (
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              {...toBlurProps(image)}
              sizes="96px"
              className="size-24 shrink-0 rounded-sm object-cover"
            />
          ) : null}
        </div>
        {dekBlock}
        <div className="flex flex-col gap-1">
          <ArticleListCardMeta authors={authors} relativeTime={relativeTime} />
          {actions}
        </div>
        {bodySlot}
      </article>
    );
  }

  return (
    <article className="flex flex-col gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-4 md:gap-9">
        <div className="flex min-w-0 flex-1 flex-col gap-1 md:gap-3 md:py-2.5">
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <h3 className="heading-sm-regular">{titleLink}</h3>
          {dekBlock ? (
            <div
              className="hidden md:block"
              data-testid="article-list-card-dek-desktop"
            >
              {dekBlock}
            </div>
          ) : null}
          <div className="hidden items-center justify-between md:flex">
            <ArticleListCardMeta
              authors={authors}
              relativeTime={relativeTime}
            />
            {actions}
          </div>
        </div>
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            {...toBlurProps(image)}
            sizes="(min-width: 768px) 154px, 96px"
            className="size-24 shrink-0 rounded-sm object-cover md:size-38.5"
          />
        ) : null}
      </div>
      {dekBlock ? (
        <div className="md:hidden" data-testid="article-list-card-dek-mobile">
          {dekBlock}
        </div>
      ) : null}
      <div className="flex flex-col gap-1 md:hidden">
        <ArticleListCardMeta authors={authors} relativeTime={relativeTime} />
        {actions}
      </div>
      {bodySlot}
    </article>
  );
};

ArticleListCard.displayName = "ArticleListCard";
