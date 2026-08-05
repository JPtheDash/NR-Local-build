import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// Thin launcher so QA can pass connection details as flags, since the Playwright
// CLI itself rejects unknown options. Recognised flags are translated to the env
// vars the config reads; everything else is forwarded to `playwright test`.
//
//   pnpm e2e --baseUrl=https://national-review-web.vercel.app --vercel-protection-bypass=abc123
//   pnpm e2e --quiet                   (don't auto-open the HTML report afterwards)
//   pnpm e2e --ui                      (forwarded through)
//   E2E_BASE_URL=... pnpm e2e          (env var still works)

const env = { ...process.env };
const forwarded: string[] = [];

for (const arg of process.argv.slice(2)) {
  if (arg.startsWith("--baseUrl=")) {
    env.E2E_BASE_URL = arg.slice("--baseUrl=".length);
  } else if (arg.startsWith("--vercel-protection-bypass=")) {
    env.PLAYWRIGHT_VERCEL_PROTECTION_BYPASS = arg.slice(
      "--vercel-protection-bypass=".length,
    );
  } else if (arg === "--quiet") {
    env.E2E_OPEN_REPORT = "never";
  } else {
    forwarded.push(arg);
  }
}

// Resolve the Playwright CLI to an absolute path and run it with the current
// Node binary, so the command never depends on a PATH lookup.
const playwrightCli = createRequire(import.meta.url).resolve(
  "@playwright/test/cli",
);

const child = spawn(process.execPath, [playwrightCli, "test", ...forwarded], {
  stdio: "inherit",
  env,
});

child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
