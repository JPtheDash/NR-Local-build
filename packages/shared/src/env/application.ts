import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const applicationEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      APP_JWT_SECRET: z.string().min(1).optional(),
      // Bearer secret for scheduled endpoints (Vercel cron).
      CRON_SECRET: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
