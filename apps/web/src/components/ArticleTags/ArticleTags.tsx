"use client";

import Link from "next/link";
import type { ComponentPropsWithRef } from "react";

import { Button } from "@/components/Button/Button";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Tag } from "@/components/Tag/Tag";
import { cn } from "@/lib/cn";
import { useT } from "next-i18next/client";

export type ArticleTagsItem = Readonly<{
  id: string;
  label: string;
  href: string | undefined;
}>;

export type ArticleTagsProps = Readonly<
  Omit<ComponentPropsWithRef<"div">, "children"> & {
    tags: readonly ArticleTagsItem[];
  }
>;

export const ArticleTags = ({ tags, className, ...rest }: ArticleTagsProps) => {
  const { t } = useT("article-tags");

  if (tags.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "col-span-12 flex flex-col gap-6 lg:col-span-6 lg:col-start-4",
        className,
      )}
      {...rest}
    >
      <div data-testid="article-tags-content" className="flex flex-col gap-6">
        <div className="flex w-full items-center">
          <SectionHeader
            className="flex-1"
            headingAs="h2"
            label={t("heading")}
            size="lg"
          />
          <Button asChild size="md" variant="tertiary">
            <Link href="/account/following">{t("manageFollowing")}</Link>
          </Button>
        </div>
        <div className="flex w-full flex-wrap items-start gap-3">
          {tags.map((tag) => (
            <Tag
              key={tag.id}
              href={tag.href}
              id={tag.id}
              label={tag.label}
              showFavoriteToggle
              targetType="tag"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

ArticleTags.displayName = "ArticleTags";
