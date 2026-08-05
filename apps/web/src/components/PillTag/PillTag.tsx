"use client";

import type { ReactNode } from "react";

import { Avatar } from "@/components/Avatar/Avatar";
import { CrossIcon } from "@/components/icons/cross";
import type { ContentHitImage } from "@/lib/content-search/types";
import { cn } from "@/lib/cn";

export type PillTagProps = Readonly<{
  label: string;
  /** 24px leading avatar (author pills). Takes precedence over `icon`. */
  avatar?: ContentHitImage;
  /** 16px leading icon (topic/tag pills). */
  icon?: ReactNode;
  onRemove: () => void;
  removeLabel: string;
}>;

/**
 * A "following" chip (Figma `.PillTag`): the pill itself is the followed
 * state; the trailing cross is the unfollow control.
 */
export const PillTag = ({
  label,
  avatar,
  icon,
  onRemove,
  removeLabel,
}: PillTagProps) => (
  <span
    className={cn(
      "bg-bg-card-default hover:bg-bg-card-hover inline-flex h-8 items-center gap-2 rounded-full py-1 pr-2",
      avatar ? "pl-1" : "pl-2",
    )}
  >
    {avatar ? <Avatar size="sm" src={avatar.src} alt="" /> : icon}
    <span className="body-xs-regular">{label}</span>
    <button
      type="button"
      aria-label={removeLabel}
      onClick={onRemove}
      className="flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer)"
    >
      <CrossIcon />
    </button>
  </span>
);

PillTag.displayName = "PillTag";
