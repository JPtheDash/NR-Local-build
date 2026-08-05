import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const REQUIRED_KEYS = [
  "ALGOLIA_APP_ID",
  "ALGOLIA_WRITE_KEY",
  "ALGOLIA_REGION",
  "SANITY_PROJECT_ID",
  "SANITY_DATASET",
  "SANITY_API_READ_TOKEN",
];

const VALID_ENV = {
  ALGOLIA_APP_ID: "app-123",
  ALGOLIA_WRITE_KEY: "write-key",
  ALGOLIA_REGION: "us",
  SANITY_PROJECT_ID: "proj-123",
  SANITY_DATASET: "production",
  SANITY_API_READ_TOKEN: "read-token",
};

describe("env", () => {
  beforeEach(() => {
    vi.resetModules();
    REQUIRED_KEYS.forEach((key) => delete process.env[key]);
    delete process.env.SKIP_ENV_VALIDATION;
  });

  afterEach(() => {
    REQUIRED_KEYS.forEach((key) => delete process.env[key]);
    delete process.env.SKIP_ENV_VALIDATION;
  });

  it("exports env with all required vars", async () => {
    Object.assign(process.env, VALID_ENV);
    const { env } = await import("./env");

    expect(env.SANITY_DATASET).toBe("production");
    expect(env.SANITY_PROJECT_ID).toBe("proj-123");
    expect(env.SANITY_API_READ_TOKEN).toBe("read-token");
  });

  it("throws when a var required by either script is missing", async () => {
    Object.assign(process.env, VALID_ENV);
    delete process.env.SANITY_API_READ_TOKEN;

    await expect(import("./env")).rejects.toThrow("SANITY_API_READ_TOKEN");
  });

  it("skips validation when SKIP_ENV_VALIDATION is true", async () => {
    process.env.SKIP_ENV_VALIDATION = "true";

    await expect(import("./env")).resolves.toBeDefined();
  });
});
