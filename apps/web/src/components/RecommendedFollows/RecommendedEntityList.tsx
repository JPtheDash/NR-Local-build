"use client";

import { Fragment } from "react";

import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { FollowButton } from "@/components/FollowButton/FollowButton";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import type { FollowEntity } from "@/lib/follows/follow-entity";

export type RecommendedEntityListProps = Readonly<{
  heading: string;
  entities: FollowEntity[];
}>;

/** A rail group of recommended follows (authors or tags) with Follow actions. */
export const RecommendedEntityList = ({
  heading,
  entities,
}: RecommendedEntityListProps) => {
  if (entities.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-4">
      <SectionHeader size="md" label={heading} />
      <Separator />
      {/* list-none strips list semantics in Safari; the role restores them. */}
      <ul role="list" className="flex list-none flex-col gap-4 p-0">
        {entities.map((entity, index) => (
          <Fragment key={entity.targetId}>
            {index > 0 && <Separator />}
            <li className="flex items-center gap-3">
              {entity.image ? (
                <Avatar
                  size="md"
                  src={entity.image.src}
                  alt={entity.image.alt}
                />
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="body-sm-medium">{entity.title}</p>
                {entity.subtitle ? (
                  <p className="label-sm-regular text-text-base-secondary truncate">
                    {entity.subtitle}
                  </p>
                ) : null}
              </div>
              <FollowButton
                asChild
                targetType={entity.targetType}
                targetId={entity.targetId}
                name={entity.title}
                recommId={entity.recommId}
              >
                <Button variant="secondary" size="sm" />
              </FollowButton>
            </li>
          </Fragment>
        ))}
      </ul>
    </section>
  );
};

RecommendedEntityList.displayName = "RecommendedEntityList";
