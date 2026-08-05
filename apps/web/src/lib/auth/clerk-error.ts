import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { isClerkError } from "@clerk/shared/error";
import type { ClerkError } from "@clerk/shared/error";

/**
 * Clerk error code returned when sign-in/up is blocked because a session is
 * already active and the instance is in single-session mode.
 */
export const SESSION_EXISTS_CODE = "session_exists";

/**
 * Clerk error code returned when sign-in is attempted with an email address
 * that does not match any existing account. Used in the checkout flow to
 * distinguish "create account automatically" from a genuine auth failure.
 */
export const IDENTIFIER_NOT_FOUND_CODE = "form_identifier_not_found";

/** Shape returned by Clerk's "future API" methods (`signIn.create`, etc.). */
export type ClerkOperationResult = { error?: ClerkError | null };

/**
 * Outcome of a single Clerk operation. On failure, `clerkError` carries the
 * resolved or thrown `ClerkError` when the SDK produced one; non-Clerk thrown
 * errors (e.g. a network error from `fetch`) surface as `{ ok: false }` with
 * no `clerkError`.
 */
export type ClerkOperationOutcome =
  { ok: true } | { ok: false; clerkError?: ClerkError };

/**
 * Runs a Clerk SDK operation that resolves to `{ error }`. Returns a
 * discriminated outcome describing success / failure, with the captured
 * `ClerkError` attached when one is available.
 */
export async function runOperationCapturingError(
  operation: () => Promise<ClerkOperationResult>,
): Promise<ClerkOperationOutcome> {
  try {
    const { error } = await operation();
    if (error == null) {
      return { ok: true };
    }
    return { ok: false, clerkError: error };
  } catch (error: unknown) {
    if (isClerkError(error)) {
      return { ok: false, clerkError: error };
    }
    return { ok: false };
  }
}

/**
 * True when the outcome failed with a Clerk error carrying the given
 * machine-stable code. Checks the top-level `.code` and the nested `.errors[]`
 * array exposed by a `ClerkAPIResponseError`.
 */
export function clerkOutcomeHasCode(
  outcome: ClerkOperationOutcome,
  code: string,
): boolean {
  if (outcome.ok) {
    return false;
  }
  const { clerkError } = outcome;
  if (clerkError == null) {
    return false;
  }
  // Clerk's type guard throws when handed a nullish value, so guard above.
  if (isClerkAPIResponseError(clerkError)) {
    if (clerkError.code === code) {
      return true;
    }
    return clerkError.errors.some((entry) => entry.code === code);
  }
  // Other ClerkError subclasses (`ClerkRuntimeError`, `ClerkOfflineError`,
  // …) expose `.code` directly without a nested `errors[]` array.
  return clerkError.code === code;
}

/**
 * No-op `signOut` callback. Passing a callback suppresses Clerk's default
 * post-sign-out navigation, keeping the user on the current page so the
 * sign-out-and-retry SSO flow can continue.
 */
export const stayOnPage = () => {
  /* intentionally empty — see doc comment */
};
