"use client";

import { Slot } from "@radix-ui/react-slot";
import { Children, cloneElement, isValidElement, Suspense } from "react";
import type { ReactElement, ReactNode } from "react";
import { useT } from "next-i18next/client";

import { Button } from "@/components/Button/Button";
import type { ButtonSize } from "@/components/Button/button-variants";
import { FollowButtonSkeleton } from "@/components/FollowButton/FollowButtonSkeleton";
import { useFollow } from "@/hooks/use-follow";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";

export type FollowButtonProps = Readonly<{
  targetType: FollowTargetType;
  targetId: string;
  name: string;
  /** Recombee attribution — set when this button renders a recommendation. */
  recommId?: string;
  /**
   * Slot the follow behavior (click handling, aria state, Follow/Following
   * label) onto a caller-provided element instead of the default promotional
   * Button, so callers control the UI. A child with its own children keeps
   * that content.
   */
  asChild?: boolean;
  children?: ReactNode;
  size?: ButtonSize;
  className?: string;
}>;

function isSlottableElement(
  node: ReactNode,
): node is ReactElement<{ children?: ReactNode }> {
  return isValidElement(node);
}

const FollowButtonInner = ({
  targetType,
  targetId,
  name,
  recommId,
  asChild = false,
  children,
  size = "md",
  className,
}: FollowButtonProps) => {
  const { t } = useT("follows");
  const { isFollowed, toggleFollowed } = useFollow(
    targetType,
    targetId,
    recommId,
  );
  const interactionProps = {
    "aria-label": t(isFollowed ? "unfollowTarget" : "followTarget", { name }),
    "aria-checked": isFollowed,
    role: "switch",
    onClick: toggleFollowed,
  };
  const label = t(isFollowed ? "following" : "follow");

  if (asChild) {
    /* eslint-disable-next-line @eslint-react/no-children-only -- asChild contract: exactly one element to merge */
    const onlyChild = Children.only(children);
    if (!isSlottableElement(onlyChild)) {
      throw new Error(
        "FollowButton with asChild expects a single React element child.",
      );
    }
    return (
      <Slot className={className} {...interactionProps}>
        {/* eslint-disable-next-line @eslint-react/no-clone-element -- intentional cloneElement for Slot composition */}
        {cloneElement(onlyChild, {
          children: onlyChild.props.children ?? label,
        })}
      </Slot>
    );
  }

  return (
    <Button
      {...interactionProps}
      className={className}
      size={size}
      variant="promotional"
    >
      {label}
    </Button>
  );
};

/**
 * Each button suspends individually on the page-wide streamed follow state,
 * so the initial HTML carries the correct state without blocking the shell.
 */
export const FollowButton = ({
  targetType,
  targetId,
  name,
  recommId,
  asChild,
  children,
  size,
  className,
}: FollowButtonProps) => (
  <Suspense fallback={<FollowButtonSkeleton className={className} />}>
    <FollowButtonInner
      targetType={targetType}
      targetId={targetId}
      name={name}
      recommId={recommId}
      asChild={asChild}
      size={size}
      className={className}
    >
      {children}
    </FollowButtonInner>
  </Suspense>
);

FollowButton.displayName = "FollowButton";
