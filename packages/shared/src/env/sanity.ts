import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const sanityEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      SANITY_PROJECT_ID: z.string().min(1).optional(),
      SANITY_DATASET: z.string().min(1).optional(),
      SANITY_API_READ_TOKEN: z.string().min(1).optional(),
      SANITY_API_WRITE_TOKEN: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
