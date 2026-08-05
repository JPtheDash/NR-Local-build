"use client";

import { useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { logOutOfViafoura } from "@/lib/viafoura";

type LogoutRunnerProps = Readonly<{
  destination: string;
}>;

/**
 * Ends the visitor's session on mount and sends them to `destination`.
 * Viafoura goes first so its logout is not racing ViafouraSessionSync, which
 * reacts to Clerk reporting signed-out. Renders no UI.
 */
export const LogoutRunner = ({ destination }: LogoutRunnerProps) => {
  const { signOut } = useClerk();
  const router = useRouter();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;

    const signOutEverywhere = async () => {
      await logOutOfViafoura();
      try {
        await signOut({ redirectUrl: destination });
      } catch {
        // Swallowed: the navigation below is what the visitor needs.
      }
      // Clerk owns the redirect above, but it may skip navigating when there
      // is no active session to end, which would strand a signed-out visitor.
      router.replace(destination);
    };

    void signOutEverywhere();
  }, [destination, router, signOut]);

  return null;
};
