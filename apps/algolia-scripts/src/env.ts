import { algoliaEnv } from "@nr/shared/env/algolia";
import { onValidationError } from "@nr/shared/env/on-validation-error";
import { sanityEnv } from "@nr/shared/env/sanity";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

// Shared by both configure-articles and reindex-articles, so each script
// requires the union of what either one needs — both already run against the
// same root .env.
export const env = createEnv({
  extends: [algoliaEnv(), sanityEnv()],
  server: {
    ALGOLIA_APP_ID: z.string().min(1),
    ALGOLIA_WRITE_KEY: z.string().min(1),
    ALGOLIA_REGION: z.enum(["us", "eu"]),
    SANITY_PROJECT_ID: z.string().min(1),
    SANITY_DATASET: z.string().min(1),
    SANITY_API_READ_TOKEN: z.string().min(1),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
  onValidationError,
});
