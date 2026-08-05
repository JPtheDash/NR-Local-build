// Imported first by every Vitest setup file so `@/env` validates without
// requiring real secrets in the test environment. `??=` preserves any value
// a test deliberately sets before importing this module.
delete process.env.SKIP_ENV_VALIDATION;
process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ??= "pk_test_local";
process.env.CLERK_SECRET_KEY ??= "sk_test_local";
process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ??= "test-project";
process.env.NEXT_PUBLIC_SANITY_DATASET ??= "test";
process.env.NEXT_PUBLIC_RECURLY_PUBLIC_KEY ??= "recurly-test-key";
process.env.SANITY_API_READ_TOKEN ??= "test-read-token";
process.env.NEXT_PUBLIC_SITE_URL ??= "http://localhost:3000";
