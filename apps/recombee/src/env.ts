import { onValidationError } from "@nr/shared/env/on-validation-error";
import { recombeeEnv } from "@nr/shared/env/recombee";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  extends: [recombeeEnv()],
  server: {
    RECOMBEE_DATABASE_ID: z.string().min(1),
    RECOMBEE_PRIVATE_TOKEN: z.string().min(1),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
  onValidationError,
});
