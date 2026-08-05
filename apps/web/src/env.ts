import { algoliaEnv } from "@nr/shared/env/algolia";
import { appleNewsEnv } from "@nr/shared/env/apple-news";
import { applicationEnv } from "@nr/shared/env/application";
import { clerkEnv } from "@nr/shared/env/clerk";
import { customerioEnv } from "@nr/shared/env/customerio";
import { freestarEnv } from "@nr/shared/env/freestar";
import { onValidationError } from "@nr/shared/env/on-validation-error";
import { recombeeEnv } from "@nr/shared/env/recombee";
import { recurlyEnv } from "@nr/shared/env/recurly";
import { rudderstackEnv } from "@nr/shared/env/rudderstack";
import { sanityEnv } from "@nr/shared/env/sanity";
import { slackEnv } from "@nr/shared/env/slack";
import { valkeyEnv } from "@nr/shared/env/valkey";
import { SANITY_API_VERSION } from "@nr/sanity/lib/sanity-api-version";
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  extends: [
    algoliaEnv(),
    appleNewsEnv(),
    applicationEnv(),
    clerkEnv(),
    customerioEnv(),
    freestarEnv(),
    recombeeEnv(),
    recurlyEnv(),
    rudderstackEnv(),
    sanityEnv(),
    slackEnv(),
    valkeyEnv(),
  ],
  // Vitest's "ui" project runs in jsdom, where `window` is defined; treating
  // it as the client would make server-only vars unavailable and throw on
  // access, unlike the real client bundle which simply never imports them.
  isServer: typeof window === "undefined" || process.env.VITEST === "true",
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
  onValidationError,
  server: {
    SANITY_API_READ_TOKEN: z.string().min(1),
    CLERK_SECRET_KEY: z
      .string()
      .startsWith("sk_", "Clerk secret keys must start with 'sk_'")
      .min(1),
    // Optional: the Clerk webhook route (svix-signed user.updated events)
    // returns 503 when unset.
    CLERK_WEBHOOK_SIGNING_SECRET: z.string().min(1).optional(),
    SANITY_REVALIDATE_SECRET: z.string().min(1).optional(),
    // Optional: features backed by the application database (e.g. pdf bundles)
    // fail at their entry points when unset.
    DATABASE_URL: z.string().min(1).optional(),
    // Set by the Vercel platform; selects the bundled Chromium for pdf printing.
    VERCEL: z.string().min(1).optional(),
    // Optional: the Studio's duration auto-fill returns 501 for YouTube URLs when unset.
    YOUTUBE_API_KEY: z.string().min(1).optional(),
    // Optional: legacy WordPress `?bypass_key=` links are ignored when unset.
    PAYWALL_BYPASS_LEGACY_SECRET: z.string().min(1).optional(),
    // Optional: bypass links for Sanity-created articles are ignored when unset.
    PAYWALL_BYPASS_SECRET: z.string().min(1).optional(),
    // Optional: the Carbonatix audio embed is skipped when unset.
    CARBONATIX_AUDIO_TOKEN: z.string().min(1).optional(),
  },
  client: {
    NEXT_PUBLIC_SITE_URL: z.url().optional(),
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z
      .string()
      .startsWith("pk_", "Clerk publishable keys must start with 'pk_'")
      .min(1),
    NEXT_PUBLIC_RECURLY_PUBLIC_KEY: z.string().min(1),
    NEXT_PUBLIC_SANITY_PROJECT_ID: z.string().min(1),
    NEXT_PUBLIC_SANITY_DATASET: z.string().min(1),
    NEXT_PUBLIC_SANITY_API_VERSION: z
      .string()
      .min(1)
      .default(SANITY_API_VERSION),
    // Client-direct analytics lanes. All optional — each adapter no-ops when unset.
    NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL: z.url().optional(),
    NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY: z.string().min(1).optional(),
    NEXT_PUBLIC_GTM_CONTAINER_ID: z
      .string()
      .startsWith("GTM-", "GTM container ids must start with 'GTM-'")
      .optional(),
    NEXT_PUBLIC_RECOMBEE_DATABASE_ID: z.string().min(1).optional(),
    NEXT_PUBLIC_RECOMBEE_PUBLIC_TOKEN: z.string().min(1).optional(),
    NEXT_PUBLIC_RECOMBEE_REGION: z.string().min(1).optional(),
    NEXT_PUBLIC_ALGOLIA_APP_ID: z.string().min(1).optional(),
    NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY: z.string().min(1).optional(),
    // Aniview player identifiers. Optional — the player no-ops when unset.
    NEXT_PUBLIC_ANIVIEW_PUBLISHER_ID: z.string().min(1).optional(),
    NEXT_PUBLIC_ANIVIEW_CHANNEL_ID: z.string().min(1).optional(),
    // Connatix identifiers. Optional — the player no-ops when its customer or
    // orientation-specific player id is unset. Signed-in players mirror the
    // legacy theme's loggedIn/loggedOut presets and fall back to the matching
    // signed-out orientation.
    NEXT_PUBLIC_CONNATIX_CUSTOMER_ID: z.string().min(1).optional(),
    NEXT_PUBLIC_CONNATIX_HORIZONTAL_PLAYER_ID: z.string().min(1).optional(),
    NEXT_PUBLIC_CONNATIX_VERTICAL_PLAYER_ID: z.string().min(1).optional(),
    NEXT_PUBLIC_CONNATIX_SIGNED_IN_HORIZONTAL_PLAYER_ID: z
      .string()
      .min(1)
      .optional(),
    NEXT_PUBLIC_CONNATIX_SIGNED_IN_VERTICAL_PLAYER_ID: z
      .string()
      .min(1)
      .optional(),
  },
  // Next.js inlines `NEXT_PUBLIC_*` by replacing the literal `process.env.X`
  // text at build time, so every client var must be destructured here rather
  // than read dynamically.
  experimental__runtimeEnv: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    NEXT_PUBLIC_RECURLY_PUBLIC_KEY: process.env.NEXT_PUBLIC_RECURLY_PUBLIC_KEY,
    NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
    NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
    NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL:
      process.env.NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL,
    NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY:
      process.env.NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY,
    NEXT_PUBLIC_GTM_CONTAINER_ID: process.env.NEXT_PUBLIC_GTM_CONTAINER_ID,
    NEXT_PUBLIC_RECOMBEE_DATABASE_ID:
      process.env.NEXT_PUBLIC_RECOMBEE_DATABASE_ID,
    NEXT_PUBLIC_RECOMBEE_PUBLIC_TOKEN:
      process.env.NEXT_PUBLIC_RECOMBEE_PUBLIC_TOKEN,
    NEXT_PUBLIC_RECOMBEE_REGION: process.env.NEXT_PUBLIC_RECOMBEE_REGION,
    NEXT_PUBLIC_ALGOLIA_APP_ID: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
    NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY:
      process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
    NEXT_PUBLIC_ANIVIEW_PUBLISHER_ID:
      process.env.NEXT_PUBLIC_ANIVIEW_PUBLISHER_ID,
    NEXT_PUBLIC_ANIVIEW_CHANNEL_ID: process.env.NEXT_PUBLIC_ANIVIEW_CHANNEL_ID,
    NEXT_PUBLIC_CONNATIX_CUSTOMER_ID:
      process.env.NEXT_PUBLIC_CONNATIX_CUSTOMER_ID,
    NEXT_PUBLIC_CONNATIX_HORIZONTAL_PLAYER_ID:
      process.env.NEXT_PUBLIC_CONNATIX_HORIZONTAL_PLAYER_ID,
    NEXT_PUBLIC_CONNATIX_VERTICAL_PLAYER_ID:
      process.env.NEXT_PUBLIC_CONNATIX_VERTICAL_PLAYER_ID,
    NEXT_PUBLIC_CONNATIX_SIGNED_IN_HORIZONTAL_PLAYER_ID:
      process.env.NEXT_PUBLIC_CONNATIX_SIGNED_IN_HORIZONTAL_PLAYER_ID,
    NEXT_PUBLIC_CONNATIX_SIGNED_IN_VERTICAL_PLAYER_ID:
      process.env.NEXT_PUBLIC_CONNATIX_SIGNED_IN_VERTICAL_PLAYER_ID,
  },
});
