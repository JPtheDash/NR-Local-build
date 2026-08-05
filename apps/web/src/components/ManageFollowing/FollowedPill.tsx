"use client";

import { useT } from "next-i18next/client";

import { TagIcon } from "@/components/icons/tag";
import { PillTag } from "@/components/PillTag/PillTag";
import type { FollowEntity } from "@/lib/follows/follow-entity";

type FollowedPillProps = Readonly<{
  entity: FollowEntity;
  onRemove: () => void;
}>;

/** One followed chip; visibility and unfollow state live in FollowedPillList. */
export const FollowedPill = ({ entity, onRemove }: FollowedPillProps) => {
  const { t } = useT("manage-following");

  return (
    <PillTag
      label={entity.title}
      avatar={entity.image}
      icon={entity.targetType === "author" ? undefined : <TagIcon />}
      onRemove={onRemove}
      removeLabel={t("unfollow", { name: entity.title })}
    />
  );
};

FollowedPill.displayName = "FollowedPill";
