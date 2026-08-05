import type { ReactNode } from "react";

import { FollowsProviderServer } from "@/components/FollowsProvider/FollowsProviderServer";
import { SignInDialogProvider } from "@/components/SignInDialogProvider/SignInDialogProvider";

export type AppProvidersProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Shared provider stack for route-group layouts, so each layout (app,
 * checkout, ...) composes the same app-wide providers from one place.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <FollowsProviderServer>
      <SignInDialogProvider>{children}</SignInDialogProvider>
    </FollowsProviderServer>
  );
}
