import { useUser } from "@clerk/nextjs";
import { startTransition, use, useOptimistic } from "react";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";
import { useFollowsState } from "@/components/FollowsProvider/use-follows-state";
import { useSignInDialog } from "@/components/SignInDialogProvider/use-sign-in-dialog";
import { followMutationKey, targetList } from "@/lib/follows/mutation-queue";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";

/**
 * Optimistic follow toggle over the page-wide FollowsProvider state. Requests
 * go through the provider's single-flight queue, so click order — not
 * response arrival order — decides the final state. Suspends via the
 * provider's streamed promise — wrap the consuming button in a `<Suspense>`
 * with a button-sized fallback. Anonymous users are prompted with the in-page
 * sign-in dialog (they may not follow; product decision 2026-07-08).
 *
 * Every toggle emits a `follow_toggled` analytics event; pass `recommId` when
 * the control renders a Recombee recommendation so the click is attributed.
 */
export function useFollow(
  targetType: FollowTargetType,
  targetId: string,
  recommId?: string,
) {
  const { state, enqueue, pendingFor } = useFollowsState();
  const { isSignedIn } = useUser();
  const { openSignIn } = useSignInDialog();
  // Tolerant read — Storybook and tests render without an AnalyticsProvider.
  const track = use(TrackingContext);

  const isFollowed = targetList(state, targetType).includes(targetId);
  const [optimisticFollowed, setOptimisticFollowed] = useOptimistic(isFollowed);

  const toggleFollowed = () => {
    if (isSignedIn !== true) {
      openSignIn();
      return;
    }
    // The queued desired state beats the rendered value: rapid clicks can
    // land before React re-renders the optimistic flip.
    const next = !(
      pendingFor(followMutationKey(targetType, targetId)) ?? optimisticFollowed
    );
    track?.({
      type: "follow_toggled",
      properties: {
        targetType,
        targetId,
        active: next,
        ...(recommId ? { recommId } : {}),
      },
    });
    startTransition(async () => {
      setOptimisticFollowed(next);
      // Awaiting keeps this click's transition (and optimistic flip) open
      // until the queue settles; an error ends it without a commit, so the
      // button reverts to canonical — no client analytics, no toast.
      await enqueue({ kind: "follow", targetType, targetId, active: next });
    });
  };

  return { isFollowed: optimisticFollowed, toggleFollowed };
}
