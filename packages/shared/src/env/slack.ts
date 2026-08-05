import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const slackEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      SLACK_BOT_TOKEN: z.string().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
