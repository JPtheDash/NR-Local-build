import { readFileSync } from "node:fs";
import path from "node:path";

import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "@/env";
import * as schema from "@/lib/db/schema";

export type Db = NodePgDatabase<typeof schema>;

/** The client handed to a `db.transaction()` callback. */
export type DbTx = Parameters<Parameters<Db["transaction"]>[0]>[0];

let db: Db | undefined;

/** Thrown by data-access functions when the deployment has no database. */
export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("Missing DATABASE_URL. Set it in apps/web/.env.local.");
    this.name = "DatabaseNotConfiguredError";
  }
}

/**
 * Lazy singleton Drizzle client over one connection pool, shared by every
 * feature that touches the application database. Sized for serverless: each
 * function instance keeps a couple of connections and reuses them across
 * invocations.
 */
export function getDb(): Db {
  if (db != null) {
    return db;
  }

  const connectionString = env.DATABASE_URL;
  if (connectionString == null || connectionString.length === 0) {
    throw new DatabaseNotConfiguredError();
  }

  const pool = new Pool({
    connectionString,
    // Sized for the sync-outbox drain, which pins one connection for a
    // lock-held claim transaction while projectors read on other connections.
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    // RDS serves certificates signed by the AWS RDS CA, which is not in the
    // default trust store; the vendored bundle is traced into the deploy via
    // outputFileTracingIncludes in next.config.ts.
    ssl: {
      ca: readFileSync(
        path.join(process.cwd(), "certs", "rds-global-bundle.pem"),
        "utf8",
      ),
    },
  });

  db = drizzle(pool, { schema });
  return db;
}
