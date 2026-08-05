import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ALGOLIA_KEYS = ["ALGOLIA_APP_ID", "ALGOLIA_WRITE_KEY", "ALGOLIA_REGION"];

describe("algoliaEnv", () => {
  beforeEach(() => {
    vi.resetModules();
    ALGOLIA_KEYS.forEach((key) => delete process.env[key]);
    delete process.env.SKIP_ENV_VALIDATION;
  });

  afterEach(() => {
    ALGOLIA_KEYS.forEach((key) => delete process.env[key]);
    delete process.env.SKIP_ENV_VALIDATION;
  });

  it("is fully optional by default", async () => {
    const { algoliaEnv } = await import("./algolia");

    expect(algoliaEnv().ALGOLIA_APP_ID).toBeUndefined();
  });

  it("passes through set values", async () => {
    process.env.ALGOLIA_APP_ID = "app-123";
    process.env.ALGOLIA_WRITE_KEY = "write-key";
    process.env.ALGOLIA_REGION = "eu";
    const { algoliaEnv } = await import("./algolia");
    const env = algoliaEnv();

    expect(env.ALGOLIA_APP_ID).toBe("app-123");
    expect(env.ALGOLIA_WRITE_KEY).toBe("write-key");
    expect(env.ALGOLIA_REGION).toBe("eu");
  });

  it("rejects a region outside the us/eu enum", async () => {
    process.env.ALGOLIA_REGION = "apac";
    const { algoliaEnv } = await import("./algolia");

    expect(() => algoliaEnv()).toThrow(/ALGOLIA_REGION/);
  });

  it("treats an empty string as unset", async () => {
    process.env.ALGOLIA_APP_ID = "";
    const { algoliaEnv } = await import("./algolia");

    expect(algoliaEnv().ALGOLIA_APP_ID).toBeUndefined();
  });

  it("skips validation when SKIP_ENV_VALIDATION is true", async () => {
    process.env.SKIP_ENV_VALIDATION = "true";
    process.env.ALGOLIA_REGION = "apac";
    const { algoliaEnv } = await import("./algolia");

    expect(() => algoliaEnv()).not.toThrow();
  });
});
