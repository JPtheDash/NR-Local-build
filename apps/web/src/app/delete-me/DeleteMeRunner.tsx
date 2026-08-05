"use client";

import { useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { logOutOfViafoura } from "@/lib/viafoura";

export function DeleteMeRunner() {
  const { signOut } = useClerk();
  const router = useRouter();
  const hasStartedRef = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;

    const deleteUser = async () => {
      await logOutOfViafoura();

      try {
        const response = await fetch("/api/delete-me", { method: "DELETE" });
        if (!response.ok) {
          throw new Error(`Delete failed with status ${response.status}`);
        }

        try {
          await signOut({ redirectUrl: "/" });
        } catch {
          // The deleted session may no longer exist for Clerk to sign out.
        }
        router.replace("/");
      } catch {
        setFailed(true);
      }
    };

    void deleteUser();
  }, [router, signOut]);

  if (failed) {
    return (
      <p className="body-md-regular text-text-base-secondary" role="alert">
        We couldn&apos;t delete this Clerk user. Confirm you&apos;re signed in
        and the site is using a development Clerk instance, then reload this
        page to try again.
      </p>
    );
  }

  return (
    <p className="body-md-regular text-text-base-secondary" role="status">
      Deleting your Clerk user…
    </p>
  );
}
