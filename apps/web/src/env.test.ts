import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const REQUIRED_KEYS = [
  "NEXT_PUBLIC_SANITY_PROJECT_ID",
  "NEXT_PUBLIC_SANITY_DATASET",
  "NEXT_PUBLIC_SANITY_API_VERSION",
  "NEXT_PUBLIC_SITE_URL",
  "SANITY_API_READ_TOKEN",
  "SANITY_REVALIDATE_SECRET",
  "CLERK_SECRET_KEY",
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
] as const;

const VALID_ENV = {
  NEXT_PUBLIC_SANITY_PROJECT_ID: "test-project",
  NEXT_PUBLIC_SANITY_DATASET: "production",
  NEXT_PUBLIC_SANITY_API_VERSION: "2026-02-01",
  SANITY_API_READ_TOKEN: "sk-test-token",
  CLERK_SECRET_KEY: "sk_valid-secret-key",
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_valid-publishable-key",
};

function without<T extends Record<string, unknown>>(
  obj: T,
  ...keys: string[]
): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([k]) => !keys.includes(k)),
  ) as Partial<T>;
}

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

  it("exports env with all valid required vars", async () => {
    Object.assign(process.env, VALID_ENV);
    const { env } = await import("./env");

    expect(env.NEXT_PUBLIC_SANITY_PROJECT_ID).toBe("test-project");
    expect(env.NEXT_PUBLIC_SANITY_DATASET).toBe("production");
    expect(env.NEXT_PUBLIC_SANITY_API_VERSION).toBe("2026-02-01");
    expect(env.SANITY_API_READ_TOKEN).toBe("sk-test-token");
  });

  it("defaults NEXT_PUBLIC_SANITY_API_VERSION when absent", async () => {
    Object.assign(
      process.env,
      without(VALID_ENV, "NEXT_PUBLIC_SANITY_API_VERSION"),
    );
    const { env } = await import("./env");

    expect(env.NEXT_PUBLIC_SANITY_API_VERSION).toBe("2026-02-01");
  });

  it("accepts optional fields when present", async () => {
    Object.assign(process.env, {
      ...VALID_ENV,
      NEXT_PUBLIC_SITE_URL: "https://nationalreview.com",
      SANITY_REVALIDATE_SECRET: "my-secret",
    });
    const { env } = await import("./env");

    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://nationalreview.com");
    expect(env.SANITY_REVALIDATE_SECRET).toBe("my-secret");
  });

  it("omits undefined optional fields", async () => {
    Object.assign(process.env, VALID_ENV);
    const { env } = await import("./env");

    expect(env.NEXT_PUBLIC_SITE_URL).toBeUndefined();
    expect(env.SANITY_REVALIDATE_SECRET).toBeUndefined();
  });

  it("throws when a required var is missing", async () => {
    Object.assign(process.env, without(VALID_ENV, "SANITY_API_READ_TOKEN"));

    await expect(import("./env")).rejects.toThrow(
      "Invalid environment variables",
    );
  });

  it("names the missing field in the error", async () => {
    Object.assign(
      process.env,
      without(VALID_ENV, "NEXT_PUBLIC_SANITY_PROJECT_ID"),
    );

    await expect(import("./env")).rejects.toThrow(
      "NEXT_PUBLIC_SANITY_PROJECT_ID",
    );
  });

  it("throws when a required var is an empty string", async () => {
    Object.assign(process.env, {
      ...VALID_ENV,
      NEXT_PUBLIC_SANITY_DATASET: "",
    });

    await expect(import("./env")).rejects.toThrow(
      "Invalid environment variables",
    );
  });

  it("throws when NEXT_PUBLIC_SITE_URL is not a valid URL", async () => {
    Object.assign(process.env, {
      ...VALID_ENV,
      NEXT_PUBLIC_SITE_URL: "not-a-url",
    });

    await expect(import("./env")).rejects.toThrow(
      "Invalid environment variables",
    );
  });

  it("mentions the .env path in the error message", async () => {
    await expect(import("./env")).rejects.toThrow(".env at the repo root");
  });

  it("throws when CLERK_SECRET_KEY is missing", async () => {
    Object.assign(process.env, without(VALID_ENV, "CLERK_SECRET_KEY"));

    await expect(import("./env")).rejects.toThrow("CLERK_SECRET_KEY");
  });

  it("throws when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is missing", async () => {
    Object.assign(
      process.env,
      without(VALID_ENV, "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"),
    );

    await expect(import("./env")).rejects.toThrow(
      "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    );
  });

  it("accepts live_ and test_ sub-prefixes for Clerk keys", async () => {
    Object.assign(process.env, {
      ...VALID_ENV,
      CLERK_SECRET_KEY: "sk_live_some-key",
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_some-key",
    });
    const { env } = await import("./env");

    expect(env.CLERK_SECRET_KEY).toBe("sk_live_some-key");
    expect(env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY).toBe("pk_live_some-key");
  });

  it("throws when CLERK_SECRET_KEY has an invalid key type prefix", async () => {
    Object.assign(process.env, {
      ...VALID_ENV,
      CLERK_SECRET_KEY: "pk_not-a-secret-key",
    });

    await expect(import("./env")).rejects.toThrow("CLERK_SECRET_KEY");
  });

  it("throws when NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY has an invalid key type prefix", async () => {
    Object.assign(process.env, {
      ...VALID_ENV,
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "sk_not-a-publishable-key",
    });

    await expect(import("./env")).rejects.toThrow(
      "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    );
  });

  it("skips validation when SKIP_ENV_VALIDATION is true", async () => {
    process.env.SKIP_ENV_VALIDATION = "true";

    await expect(import("./env")).resolves.toBeDefined();
  });
});
