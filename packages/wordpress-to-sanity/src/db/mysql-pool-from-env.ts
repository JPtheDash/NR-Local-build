import { createPool, type Pool } from "mysql2/promise";

import type { MigrationMysqlEnv } from "#/client/migration-environment";

export function createMysqlPoolFromEnv(env: MigrationMysqlEnv): Pool {
  return createPool({
    host: env.host,
    port: env.port,
    user: env.user,
    password: env.password,
    database: env.database,
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
    enableKeepAlive: true,
    namedPlaceholders: true,
  });
}
