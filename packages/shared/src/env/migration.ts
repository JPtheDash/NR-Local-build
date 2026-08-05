import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const migrationEnv = (overridePresetOptions?: OverridePresetOptions) =>
  createEnv({
    server: {
      SANITY_MIGRATION_PERSIST_PIPELINE_DATA: z
        .enum(["true", "false"])
        .default("false")
        .transform((value) => value === "true"),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
