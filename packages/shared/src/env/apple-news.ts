import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const appleNewsEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      APPLE_NEWS_CHANNEL_ID: z.string().min(1).optional(),
      APPLE_NEWS_API_KEY_ID: z.string().min(1).optional(),
      APPLE_NEWS_API_SECRET: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
