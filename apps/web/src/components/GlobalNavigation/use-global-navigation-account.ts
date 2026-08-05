"use client";

import { createContext, use } from "react";
import { useUser } from "@clerk/nextjs";

export type GlobalNavigationAccountState = {
  isLoaded: boolean;
  isSignedIn: boolean;
  user: {
    firstName?: string;
    primaryEmailAddress: { emailAddress: string } | null;
  } | null;
};

/**
 * Lets Storybook render a signed-in state without a real Clerk session,
 * by providing a value here instead of relying on live Clerk auth.
 */
const GlobalNavigationAccountOverrideContext =
  createContext<GlobalNavigationAccountState | null>(null);

export const GlobalNavigationAccountOverrideProvider =
  GlobalNavigationAccountOverrideContext.Provider;

export function useGlobalNavigationAccount(): GlobalNavigationAccountState {
  const override = use(GlobalNavigationAccountOverrideContext);
  const clerkUser = useUser();

  if (override != null) {
    return override;
  }

  return {
    isLoaded: clerkUser.isLoaded,
    isSignedIn: clerkUser.isSignedIn === true,
    user:
      clerkUser.user == null
        ? null
        : {
            firstName: clerkUser.user.firstName ?? undefined,
            primaryEmailAddress: clerkUser.user.primaryEmailAddress
              ?.emailAddress
              ? {
                  emailAddress: clerkUser.user.primaryEmailAddress.emailAddress,
                }
              : null,
          },
  };
}
