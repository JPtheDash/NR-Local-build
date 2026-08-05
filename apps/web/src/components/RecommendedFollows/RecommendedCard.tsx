"use client";

import { Avatar } from "@/components/Avatar/Avatar";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import type { FollowEntity } from "@/lib/follows/follow-entity";

type RecommendedCardProps = Readonly<{
  entity: FollowEntity;
}>;

export const RecommendedCard = ({ entity }: RecommendedCardProps) => (
  <div className="bg-bg-card-default rounded-base flex w-full flex-col items-center gap-4 p-5 text-center md:flex-1">
    {entity.image ? (
      <Avatar size="lg" src={entity.image.src} alt={entity.image.alt} />
    ) : null}
    <div className="flex flex-col gap-1">
      <p className="heading-sm-regular">{entity.title}</p>
      {entity.subtitle ? (
        <p className="label-md-regular text-text-base-secondary">
          {entity.subtitle}
        </p>
      ) : null}
    </div>
    <FollowButton
      targetType={entity.targetType}
      targetId={entity.targetId}
      name={entity.title}
      recommId={entity.recommId}
      size="sm"
    />
  </div>
);
