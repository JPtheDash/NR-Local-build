"use client";

import { useT } from "next-i18next/client";

import { FollowedSection } from "@/components/ManageFollowing/FollowedSection";
import type { FollowEntity } from "@/lib/follows/follow-entity";

export type ManageFollowingDisplayProps = Readonly<{
  topics: FollowEntity[];
  authors: FollowEntity[];
  tags: FollowEntity[];
}>;

/**
 * Pure display half of Manage Following — reusable wherever the hydrated
 * follow lists are already available (feed tab, Account Management).
 */
export const ManageFollowingDisplay = ({
  topics,
  authors,
  tags,
}: ManageFollowingDisplayProps) => {
  const { t } = useT("manage-following");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 md:flex-row">
        <FollowedSection
          title={t("followedAuthors")}
          entities={authors}
          emptyMessage={t("emptyAuthors")}
        />
        <FollowedSection
          title={t("followedTopics")}
          entities={topics}
          emptyMessage={t("emptyTopics")}
        />
      </div>
      <div className="flex flex-col md:flex-row">
        <FollowedSection
          title={t("followedTags")}
          entities={tags}
          emptyMessage={t("emptyTags")}
        />
      </div>
    </div>
  );
};

ManageFollowingDisplay.displayName = "ManageFollowingDisplay";
