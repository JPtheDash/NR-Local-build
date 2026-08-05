import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";
import { withSerwist } from "@serwist/turbopack";

const nextConfig: NextConfig = {
  reactCompiler: true,
  cacheComponents: true,
  cacheLife: { default: sanity },
  redirects() {
    // Open the feed on the default section. Kept here (not a page redirect) so
    // it resolves before the streaming layout flushes — a clean 307, no flash.
    return Promise.resolve([
      {
        source: "/me",
        destination: "/me/feed",
        permanent: false,
      },
    ]);
  },
  headers() {
    return [
      {
        // Served without a file extension per Apple's Universal Links spec;
        // Next would otherwise serve it as application/octet-stream.
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
    ];
  },
  // The bundle pdf renderer launches its own Chromium; bundling these breaks
  // the browser binary resolution.
  serverExternalPackages: ["@sparticuz/chromium", "playwright-core"],
  // The pdf renderer reads the woff2 files from disk to inline them as
  // @font-face data URIs, which output tracing cannot detect. Likewise,
  // playwright-core loads browsers.json via a computed require() path, and
  // @sparticuz/chromium reads its compressed browser archives with fs.
  outputFileTracingIncludes: {
    // db.ts verifies RDS TLS against the vendored CA bundle at runtime.
    "/*": ["./certs/*.pem"],
    "/api/pdf-bundles/*": [
      "./public/fonts/*.woff2",
      "../../node_modules/.pnpm/playwright-core@*/node_modules/playwright-core/browsers.json",
      "../../node_modules/.pnpm/@sparticuz+chromium@*/node_modules/@sparticuz/chromium/bin/*",
    ],
  },
};

export default withSerwist(nextConfig);
