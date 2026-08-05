import { migrationEnv } from "@nr/shared/env/migration";
import { migrationMysqlEnv } from "@nr/shared/env/migration-mysql";
import { onValidationError } from "@nr/shared/env/on-validation-error";
import { sanityEnv } from "@nr/shared/env/sanity";
import { workflowEnv } from "@nr/shared/env/workflow";
import { SANITY_API_VERSION } from "@nr/sanity/lib/sanity-api-version";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import type { MigrationEnvironment } from "@nr/wordpress-to-sanity/core";

const WP_UPLOADS_BASE_URL =
  "https://www.nationalreview.com/wp-content/uploads/";

const env = createEnv({
  extends: [sanityEnv(), migrationEnv(), migrationMysqlEnv(), workflowEnv()],
  server: {
    SANITY_PROJECT_ID: z.string().trim().min(1),
    SANITY_DATASET: z.string().trim().min(1),
    SANITY_API_WRITE_TOKEN: z.string().trim().min(1),
    SANITY_MIGRATION_DB_HOST: z.string().trim().min(1),
    SANITY_MIGRATION_DB_USER: z.string().trim().min(1),
    SANITY_MIGRATION_DB_PASSWORD: z.string().trim().min(1),
    SANITY_MIGRATION_DB_NAME: z.string().trim().min(1),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  skipValidation: process.env.SKIP_ENV_VALIDATION === "true",
  onValidationError,
});

export function getWordPressToSanityEnvironment(): MigrationEnvironment {
  return {
    sanity: {
      projectId: env.SANITY_PROJECT_ID,
      dataset: env.SANITY_DATASET,
      token: env.SANITY_API_WRITE_TOKEN,
      apiVersion: SANITY_API_VERSION,
    },
    mysql: {
      host: env.SANITY_MIGRATION_DB_HOST,
      port: env.SANITY_MIGRATION_DB_PORT,
      user: env.SANITY_MIGRATION_DB_USER,
      password: env.SANITY_MIGRATION_DB_PASSWORD,
      database: env.SANITY_MIGRATION_DB_NAME,
    },
    workflow: {
      serverAddress: env.WORKFLOW_ADDRESS,
      namespace: env.WORKFLOW_NAMESPACE,
      taskQueue: env.WORKFLOW_TASK_QUEUE,
    },
    persistPipelineData: env.SANITY_MIGRATION_PERSIST_PIPELINE_DATA,
    wpUploadsBaseUrl: WP_UPLOADS_BASE_URL,
  };
}
