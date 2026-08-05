import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const clerkEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      CLERK_SECRET_KEY: z
        .string()
        .startsWith("sk_", "Clerk secret keys must start with 'sk_'")
        .min(1)
        .optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
