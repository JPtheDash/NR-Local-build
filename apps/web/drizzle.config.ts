import { defineConfig } from "drizzle-kit";

// Run via `pnpm db:push`; dotenvx loads DATABASE_URL from the root env files.
// RDS certificates are signed by the AWS RDS CA, which is not in the default
// trust store, so the pg driver verifies against the vendored bundle.
const url = `${process.env.DATABASE_URL ?? ""}?sslmode=verify-full&sslrootcert=./certs/rds-global-bundle.pem`;

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  // Everything this app owns lives in the "users" pg schema; without the
  // filter drizzle-kit only manages "public" and silently skips the tables.
  schemaFilter: ["users"],
  dbCredentials: { url },
});
