import { safeRedirectTarget } from "@nr/shared/redirect";

/**
 * Route that completes an SSO round trip Clerk could not finish on its own —
 * a first-time provider account transferred between sign-in and sign-up, or a
 * sign-in still to be finalized.
 */
export const SSO_CALLBACK_PATH = "/sso-callback";

/** Query parameter naming where a visitor should land once SSO completes. */
export const SSO_REDIRECT_PARAM = "redirect_url";

/**
 * Page the visitor is on, as a same-origin relative path. The sign-in form is
 * embedded in the checkout, dialogs and the paywall as well as its own page, so
 * SSO returns here rather than to a fixed route.
 */
export function currentPagePath(): string {
  if (typeof window === "undefined") {
    return "/";
  }
  return window.location.pathname + window.location.search;
}

/**
 * Callback URL for `signIn.sso()` / `signUp.sso()`, carrying the destination so
 * the visitor lands back where the flow started. Absolute and protocol-relative
 * destinations are dropped by `safeRedirectTarget`, so the parameter cannot be
 * abused as an open redirect.
 */
export function buildSsoCallbackUrl(destination: string): string {
  const params = new URLSearchParams({
    [SSO_REDIRECT_PARAM]: safeRedirectTarget(destination),
  });
  return `${SSO_CALLBACK_PATH}?${params.toString()}`;
}
