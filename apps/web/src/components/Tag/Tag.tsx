"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useT } from "next-i18next/client";

import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { CheckIcon } from "@/components/icons/check";
import { PlusIcon } from "@/components/icons/plus";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import { useFollow } from "@/hooks/use-follow";
import { cn } from "@/lib/cn";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";

export type TagProps = Readonly<{
  label: string;
  href: string | undefined;
  /** Tag's value/slug. The favorite toggle only renders when it is known. */
  id?: string;
  showFavoriteToggle?: boolean;
  /** Follow target the toggle acts on. */
  targetType: FollowTargetType;
  className?: string;
}>;

type TagFollowToggleProps = Readonly<{
  id: string;
  label: string;
  targetType: FollowTargetType;
}>;

const TagFollowToggle = ({ id, label, targetType }: TagFollowToggleProps) => {
  const { t } = useT("tag");
  const { isFollowed, toggleFollowed } = useFollow(targetType, id);

  return (
    <button
      aria-label={t(isFollowed ? "removeFromFavorites" : "addToFavorites", {
        label,
      })}
      aria-pressed={isFollowed}
      className={cn(
        "focus-ring flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-l-sm",
        isFollowed &&
          "bg-bg-button-primary-regular-active text-text-button-primary-regular-icon-default",
      )}
      onClick={toggleFollowed}
      type="button"
    >
      {isFollowed ? (
        <CheckIcon className="size-3" />
      ) : (
        <PlusIcon className="size-3" />
      )}
    </button>
  );
};

export const Tag = ({
  label,
  href,
  id,
  showFavoriteToggle = false,
  targetType,
  className,
}: TagProps) => {
  const hasToggle = showFavoriteToggle && id != null;

  const labelClassName = cn(
    "body-xs-regular-italic text-text-button-secondary-base-default flex h-full items-center gap-1.5 px-2 whitespace-nowrap",
    hasToggle && "border-border-button-secondary-default border-l",
  );

  const labelContent = (
    <>
      {label}
      {href && <ArrowRightIcon className="size-3" data-testid="tag-arrow" />}
    </>
  );

  return (
    <div
      className={cn(
        "border-border-button-secondary-default bg-bg-button-secondary-default flex h-6 items-center rounded-sm border border-solid",
        className,
      )}
      data-testid="tag"
    >
      {hasToggle ? (
        <Suspense fallback={<Skeleton className="size-6 rounded-l-sm" />}>
          <TagFollowToggle id={id} label={label} targetType={targetType} />
        </Suspense>
      ) : null}
      {href ? (
        <Link className={cn("focus-ring", labelClassName)} href={href}>
          {labelContent}
        </Link>
      ) : (
        <div className={labelClassName}>{labelContent}</div>
      )}
    </div>
  );
};

Tag.displayName = "Tag";
