"use client";

import { startTransition, useOptimistic } from "react";

import { useFollowsState } from "@/components/FollowsProvider/use-follows-state";
import { FollowedPill } from "@/components/ManageFollowing/FollowedPill";
import type { FollowEntity } from "@/lib/follows/follow-entity";
import { followMutationKey, targetList } from "@/lib/follows/mutation-queue";

type FollowedPillListProps = Readonly<{
  entities: FollowEntity[];
  emptyMessage: string;
}>;

/**
 * Filters the hydrated entities down to those still followed and owns the
 * optimistic removal, so unfollowing the last pill swaps straight to the
 * section's empty message instead of leaving a blank card. Re-following
 * (e.g. via an adjacent recommendation) brings a pill back through the
 * committed state.
 */
export const FollowedPillList = ({
  entities,
  emptyMessage,
}: FollowedPillListProps) => {
  const { state, enqueue, pendingFor } = useFollowsState();
  const followedEntities = entities.filter(
    (entity) =>
      pendingFor(followMutationKey(entity.targetType, entity.targetId)) ??
      targetList(state, entity.targetType).includes(entity.targetId),
  );
  const [visibleEntities, hideEntity] = useOptimistic(
    followedEntities,
    (current: FollowEntity[], targetId: string) =>
      current.filter((entity) => entity.targetId !== targetId),
  );

  const unfollow = (entity: FollowEntity) => {
    startTransition(async () => {
      hideEntity(entity.targetId);
      // Awaiting keeps the optimistic removal open until the queue settles;
      // an error ends the transition without a commit, restoring the pill.
      await enqueue({
        kind: "follow",
        targetType: entity.targetType,
        targetId: entity.targetId,
        active: false,
      });
    });
  };

  if (visibleEntities.length === 0) {
    return (
      <p className="body-sm-regular text-text-base-secondary">{emptyMessage}</p>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-1.5">
      {visibleEntities.map((entity) => (
        <FollowedPill
          key={entity.targetId}
          entity={entity}
          onRemove={() => {
            unfollow(entity);
          }}
        />
      ))}
    </div>
  );
};

FollowedPillList.displayName = "FollowedPillList";
