# Viafoura SSO (Clerk → Viafoura via OpenID Connect)

The comments widget (`CommentsSection`) bridges the site's Clerk session into
Viafoura so readers sign in once. The code side ships in
`apps/web/src/components/CommentsSection/ViafouraSessionSync.tsx` and is inert
until the two configuration steps below are completed. Until then, signed-in
readers see the widget's own LOG IN / SIGN UP buttons.

Reference: <https://documentation.viafoura.com/docs/openidconnect-integration>

## How it works

1. A signed-in reader loads an article. `ViafouraSessionSync` asks Clerk for a
   JWT minted from the `viafoura` JWT template and calls
   `window.vf.session.login.openIdConnect(idToken)`.
2. Viafoura's backend fetches Clerk's public JWKS (via the well-known
   configuration URL configured in their console), verifies the token's
   signature and `iss`/`aud`/`exp` claims, then creates or updates the
   Viafoura user from `sub`/`name`/`email`/`picture` and starts a session.
3. When the reader signs out of Clerk, the component calls
   `window.vf.session.logout()`. If Viafoura ever requests authentication
   itself, the component suppresses Viafoura's login UI and either refreshes
   the token (signed in) or opens the site's sign-in dialog (signed out).

## Step 1 — Clerk dashboard: create the JWT template

Clerk dashboard → Configure → JWT templates → New template:

- **Name**: `viafoura` (must match `CLERK_JWT_TEMPLATE` in
  `ViafouraSessionSync.tsx`)
- **Claims**:

  ```json
  {
    "aud": "viafoura",
    "name": "{{user.full_name}}",
    "email": "{{user.primary_email_address}}",
    "picture": "{{user.image_url}}"
  }
  ```

`sub`, `iss`, `iat`, and `exp` are added by Clerk automatically. The default
60-second lifetime is fine — Viafoura only validates the token at login and
maintains its own session afterwards.

## Step 2 — Viafoura admin console: configure OIDC

Admin console → Settings → Authentication → OpenID Connect (ask the Viafoura
CSM if the section is not visible):

- **Client ID**: `viafoura` (must match the `aud` claim above)
- **Well-known configuration URL**: Clerk instance's
  `https://<clerk-frontend-api-domain>/.well-known/openid-configuration`

The Clerk development and production instances have different issuer domains,
so each Viafoura-provisioned site (staging vs production) needs the matching
well-known URL.

## Verifying

On a Viafoura-provisioned domain, sign in to the site and load an article:
the widget should show the reader as logged in (no LOG IN / SIGN UP buttons)
and allow posting. Signing out of the site should return the widget to its
logged-out state on the next page load.
