import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const recombeeEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      RECOMBEE_DATABASE_ID: z.string().min(1).optional(),
      RECOMBEE_PRIVATE_TOKEN: z.string().min(1).optional(),
      // No default here — createRecombeeClient owns the us-west fallback.
      RECOMBEE_REGION: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
