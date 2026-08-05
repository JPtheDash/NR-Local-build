import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const { hostname } = new URL(baseURL);

const targetsLocalhost = hostname === "localhost" || hostname === "127.0.0.1";
const targetsVercel = hostname.endsWith(".vercel.app");

// Vercel Deployment Protection blocks *.vercel.app deployments; automation
// bypasses it with a per-request header carrying the project's bypass secret.
// https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation
const vercelBypassToken =
  process.env.PLAYWRIGHT_VERCEL_PROTECTION_BYPASS?.trim();

if (targetsVercel && !vercelBypassToken) {
  throw new Error(
    "Targeting a *.vercel.app deployment requires a Vercel protection-bypass token. " +
      "Set PLAYWRIGHT_VERCEL_PROTECTION_BYPASS in .env, or pass --vercel-protection-bypass=<token>.",
  );
}

const vercelBypassHeaders =
  targetsVercel && vercelBypassToken
    ? {
        "x-vercel-protection-bypass": vercelBypassToken,
        "x-vercel-set-bypass-cookie": "true",
      }
    : undefined;

// Open the HTML report after a run by default; the `--quiet` flag (handled in
// e2e/run.ts) sets E2E_OPEN_REPORT=never. Never auto-open in CI.
const openReport =
  !process.env.CI && process.env.E2E_OPEN_REPORT !== "never"
    ? "always"
    : "never";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["html", { open: openReport }]],
  use: {
    baseURL,
    extraHTTPHeaders: vercelBypassHeaders,
    // Always record a trace so every run has a per-step film strip in the report.
    trace: "on",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  // Only boot a local dev server when the target is localhost. Against a remote
  // URL (e.g. the Vercel dev deployment) there is nothing to start — Playwright
  // hits E2E_BASE_URL directly. Reuses an already-running instance so QA can
  // start the server themselves. Next's cold start is slow, hence the long timeout.
  webServer: targetsLocalhost
    ? {
        command: "pnpm dev",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 240 * 1000,
        stdout: "ignore",
        stderr: "pipe",
      }
    : undefined,
});
