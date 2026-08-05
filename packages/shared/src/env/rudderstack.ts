import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const rudderstackEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      CDP_CONTENT_RELAY_SECRET: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
