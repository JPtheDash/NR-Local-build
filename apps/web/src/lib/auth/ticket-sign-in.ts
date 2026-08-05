import type { SignInFutureResource } from "@clerk/shared/types";

import { runOperationCapturingError } from "@/lib/auth/clerk-error";

export async function completeTicketSignIn(
  signIn: SignInFutureResource | null | undefined,
  ticket: string,
): Promise<boolean> {
  if (signIn == null) {
    return false;
  }

  const created = await runOperationCapturingError(() =>
    signIn.create({ strategy: "ticket", ticket }),
  );
  if (!created.ok) {
    return false;
  }

  if (signIn.status !== "complete") {
    return false;
  }

  const finalized = await runOperationCapturingError(() => signIn.finalize());
  return finalized.ok;
}
