// Creates or updates the Clerk JWT template that ViafouraSessionSync mints
// tokens from, on whichever Clerk instance CLERK_SECRET_KEY belongs to.
// Idempotent: edit TEMPLATE and re-run to change claims — the claims object
// is replaced wholesale, so removing a claim here removes it from Clerk.
// Setup context: docs/viafoura-sso.md.
//
// Usage:
//   pnpm clerk:jwt-template                                # dev (env files)
//   CLERK_SECRET_KEY=sk_live_... pnpm clerk:jwt-template   # production
import { onValidationError } from "@nr/shared/env/on-validation-error";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { CLERK_JWT_TEMPLATE } from "@/components/CommentsSection/clerk-jwt-template";

const env = createEnv({
  server: {
    CLERK_SECRET_KEY: z
      .string()
      .startsWith("sk_", "Clerk secret keys must start with 'sk_'"),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  onValidationError,
});

// Viafoura validates `aud` against the OIDC client id configured in its admin
// console; name/email/picture are optional profile claims. `sub`, `iss`,
// `iat`, and `exp` are added by Clerk and must not appear here.
// https://documentation.viafoura.com/docs/openidconnect-integration
const TEMPLATE = {
  name: CLERK_JWT_TEMPLATE,
  lifetime: 60,
  claims: {
    aud: "viafoura",
    name: "{{user.full_name}}",
    email: "{{user.primary_email_address}}",
    picture: "{{user.image_url}}",
  },
};

const jwtTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  lifetime: z.number(),
  claims: z.record(z.string(), z.unknown()),
});

const listResponseSchema = z.union([
  z.array(jwtTemplateSchema),
  z.object({ data: z.array(jwtTemplateSchema) }).transform(({ data }) => data),
]);

const clerkApi = async (path: string, init?: RequestInit): Promise<unknown> => {
  const response = await fetch(`https://api.clerk.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.CLERK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
  });
  const body: unknown = await response.json();
  if (!response.ok) {
    throw new Error(
      `${init?.method ?? "GET"} ${path} failed (${response.status}): ${JSON.stringify(body)}`,
    );
  }
  return body;
};

const main = async () => {
  const instance = env.CLERK_SECRET_KEY.startsWith("sk_live_")
    ? "production"
    : "development";
  // eslint-disable-next-line no-console -- CLI script reports progress to stdout
  console.log(`Clerk instance: ${instance}`);

  const existing = listResponseSchema
    .parse(await clerkApi("/jwt_templates?limit=50"))
    .find((template) => template.name === TEMPLATE.name);

  const upserted = jwtTemplateSchema.parse(
    existing == null
      ? await clerkApi("/jwt_templates", {
          method: "POST",
          body: JSON.stringify(TEMPLATE),
        })
      : await clerkApi(`/jwt_templates/${existing.id}`, {
          method: "PATCH",
          body: JSON.stringify(TEMPLATE),
        }),
  );

  // eslint-disable-next-line no-console -- CLI script reports its result to stdout
  console.log(
    `${existing == null ? "Created" : "Updated"} JWT template "${upserted.name}" (${upserted.id}), lifetime ${upserted.lifetime}s\n` +
      `Claims: ${JSON.stringify(upserted.claims, null, 2)}`,
  );
};

// eslint-disable-next-line unicorn/prefer-top-level-await -- tsx runs this file as CJS (apps/web is not "type": "module"), where top-level await is unavailable
main().catch((error: unknown) => {
  // eslint-disable-next-line no-console -- CLI script reports failures to stderr
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
