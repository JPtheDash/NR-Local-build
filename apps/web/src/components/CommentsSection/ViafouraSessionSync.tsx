"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";
import { useCallback, useEffect, useState } from "react";

import { CLERK_JWT_TEMPLATE } from "@/components/CommentsSection/clerk-jwt-template";
import type { ViafouraUser } from "@/lib/viafoura";
import { whenViafouraReady } from "@/lib/viafoura";
import { SignInDialog } from "@/components/SignInDialog/SignInDialog";

const VIAFOURA_GUEST_PRIVILEGE = "guest";

// Module-level so the once-per-page Viafoura middleware always reaches the
// handler of the currently mounted instance, even across remounts.
let currentAuthHandler: (() => void) | null = null;

const hasViafouraSession = (user: ViafouraUser) =>
  user.user_privilege != null &&
  user.user_privilege !== VIAFOURA_GUEST_PRIVILEGE;

const isAuthenticationNeededEvent = (channel: string, event: string) =>
  channel === "authentication" && (event === "needed" || event === "required");

/**
 * Bridges the Clerk session into Viafoura via OpenID Connect so users signed
 * in to the site are also signed in to the comments widget. Renders no UI of
 * its own except a sign-in dialog opened when Viafoura requests
 * authentication while the visitor is signed out.
 */
export const ViafouraSessionSync = () => {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const router = useRouter();
  const { t } = useT("comments");
  const [signInOpen, setSignInOpen] = useState(false);

  const loginWithFreshToken = useCallback(async () => {
    const { vf } = window;
    if (vf == null) {
      return;
    }
    const idToken = await getToken({
      template: CLERK_JWT_TEMPLATE,
      skipCache: true,
    });
    if (idToken != null) {
      vf.session.login.openIdConnect(idToken);
    }
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    let cancelled = false;

    whenViafouraReady(() => {
      const { vf } = window;
      if (cancelled || vf == null) {
        return;
      }
      void vf.context.get("user").then(async (user) => {
        if (cancelled) {
          return;
        }
        if (isSignedIn && !hasViafouraSession(user)) {
          await loginWithFreshToken();
        } else if (!isSignedIn && hasViafouraSession(user)) {
          await vf.session.logout();
        }
      });
    });

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, loginWithFreshToken]);

  useEffect(() => {
    const handleAuthenticationNeeded = () => {
      if (isSignedIn) {
        void loginWithFreshToken();
      } else {
        setSignInOpen(true);
      }
    };

    currentAuthHandler = handleAuthenticationNeeded;

    whenViafouraReady(() => {
      const { vf } = window;
      if (vf == null || vf.__nrAuthMiddlewareRegistered) {
        return;
      }
      vf.__nrAuthMiddlewareRegistered = true;
      // eslint-disable-next-line sonarjs/function-return-type -- Viafoura's $prepublish contract: return false to cancel, or the event object to pass through
      vf.$prepublish((channel, event, ...args) => {
        if (isAuthenticationNeededEvent(channel, event)) {
          currentAuthHandler?.();
          return false;
        }
        return { channel, event, args };
      });
    });

    return () => {
      if (currentAuthHandler === handleAuthenticationNeeded) {
        currentAuthHandler = null;
      }
    };
  }, [isSignedIn, loginWithFreshToken]);

  const handleSignInComplete = () => {
    router.refresh();
  };

  return (
    <SignInDialog
      accessibleTitle={t("logIn")}
      onOpenChange={setSignInOpen}
      onSignInComplete={handleSignInComplete}
      open={signInOpen}
    />
  );
};
