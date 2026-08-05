"use client";

import { createContext, use } from "react";
import { useUser } from "@clerk/nextjs";

export type CommentsAccountState = {
  isLoaded: boolean;
  isSignedIn: boolean;
};

/**
 * Lets Storybook render signed-in/out states without a real Clerk session,
 * by providing a value here instead of relying on live Clerk auth.
 */
const CommentsAccountOverrideContext =
  createContext<CommentsAccountState | null>(null);

export const CommentsAccountOverrideProvider =
  CommentsAccountOverrideContext.Provider;

export function useCommentsAccount(): CommentsAccountState {
  const override = use(CommentsAccountOverrideContext);
  const clerkUser = useUser();

  if (override != null) {
    return override;
  }

  return {
    isLoaded: clerkUser.isLoaded,
    isSignedIn: clerkUser.isSignedIn === true,
  };
}
