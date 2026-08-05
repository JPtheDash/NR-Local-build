import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const algoliaEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      ALGOLIA_APP_ID: z.string().min(1).optional(),
      ALGOLIA_WRITE_KEY: z.string().min(1).optional(),
      ALGOLIA_REGION: z.enum(["us", "eu"]).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
