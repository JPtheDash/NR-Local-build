"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import { FollowsContext } from "@/components/FollowsProvider/follows-context";
import { ManageFollowingDisplay } from "@/components/ManageFollowing/ManageFollowingDisplay";
import { Skeleton } from "@/components/ui/skeleton/skeleton";
import type { FollowDetails } from "@/lib/follows/follow-details";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; details: FollowDetails };

async function loadDetailsInto(
  loadFollowDetails: (signal?: AbortSignal) => Promise<FollowDetails>,
  controller: AbortController,
  onSettled: (state: LoadState) => void,
): Promise<void> {
  try {
    const details = await loadFollowDetails(controller.signal);
    onSettled({ status: "ready", details });
  } catch {
    if (!controller.signal.aborted) {
      onSettled({ status: "error" });
    }
  }
}

const SectionsSkeleton = () => (
  <div
    className="flex flex-col gap-6 md:flex-row"
    data-testid="manage-following-skeleton"
  >
    {Array.from({ length: 2 }, (_, index) => (
      <Skeleton key={index} className="rounded-base h-40 flex-1" />
    ))}
  </div>
);

/**
 * Self-contained Manage Following view: loads the signed-in user's hydrated
 * follows and renders the followed topics/authors/tags cards. Reused by the
 * feed's Manage Following tab and, later, Account Management.
 */
export const ManageFollowing = () => {
  const { t } = useT("manage-following");
  const { loadFollowDetails } = use(FollowsContext);
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    void loadDetailsInto(loadFollowDetails, controller, setState);
  }, [loadFollowDetails]);

  useEffect(() => {
    load();
    return () => {
      controllerRef.current?.abort();
    };
  }, [load]);

  const retry = () => {
    setState({ status: "loading" });
    load();
  };

  if (state.status === "loading") {
    return <SectionsSkeleton />;
  }

  if (state.status === "error") {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="body-sm-regular text-text-base-secondary">
          {t("loadError")}
        </p>
        <Button variant="secondary" size="sm" onClick={retry}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  return (
    <ManageFollowingDisplay
      topics={state.details.topics}
      authors={state.details.authors}
      tags={state.details.tags}
    />
  );
};

ManageFollowing.displayName = "ManageFollowing";
