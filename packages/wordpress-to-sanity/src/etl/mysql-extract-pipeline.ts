import type { Pool } from "mysql2/promise";

import { getMysqlMigrationEnv } from "#/client/client-context";
import { createMysqlPoolFromEnv } from "#/db/mysql-pool-from-env";

export async function withMysqlExtractConnection<T>(
  fn: (pool: Pool) => Promise<T>,
): Promise<T> {
  const env = getMysqlMigrationEnv();
  const pool = createMysqlPoolFromEnv(env);
  try {
    return await fn(pool);
  } finally {
    await pool.end();
  }
}
