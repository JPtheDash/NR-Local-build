"use client";

import { createContext } from "react";

export type SignInDialogContextValue = {
  openSignIn: () => void;
};

// Default lets consumers render outside a provider (Storybook, tests) as a
// no-op, mirroring the FollowsContext convention.
export const SignInDialogContext = createContext<SignInDialogContextValue>({
  openSignIn: () => {},
});
