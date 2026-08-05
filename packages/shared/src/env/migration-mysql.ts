import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { presetOptions } from "./preset";
import type { OverridePresetOptions } from "./preset";

export const migrationMysqlEnv = (
  overridePresetOptions?: OverridePresetOptions,
) =>
  createEnv({
    server: {
      SANITY_MIGRATION_DB_HOST: z.string().trim().min(1).optional(),
      SANITY_MIGRATION_DB_PORT: z.coerce
        .number()
        .gte(1)
        .lte(65_535)
        .default(3306),
      SANITY_MIGRATION_DB_USER: z.string().trim().min(1).optional(),
      SANITY_MIGRATION_DB_PASSWORD: z.string().trim().min(1).optional(),
      SANITY_MIGRATION_DB_NAME: z.string().trim().min(1).optional(),
    },
    ...presetOptions,
    ...overridePresetOptions,
  });
