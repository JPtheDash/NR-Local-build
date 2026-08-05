/**
 * Must match the JWT template name on the Clerk instance (created by
 * `src/scripts/upsert-viafoura-jwt-template.ts`); the template's `aud` claim
 * must match the OIDC client id configured in the Viafoura admin console.
 * https://documentation.viafoura.com/docs/openidconnect-integration
 */
export const CLERK_JWT_TEMPLATE = "viafoura";
