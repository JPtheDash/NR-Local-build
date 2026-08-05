import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const freestarEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      // When false, non-production environments report the production page
      // URL to Freestar/GTM so ad inventory serves as it would in production.
      FREESTAR_LIVE_MODE: z
        .enum(["true", "false"])
        .default("false")
        .transform((value) => value === "true"),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
