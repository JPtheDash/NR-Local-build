import { createSerwistRoute } from "@serwist/turbopack";

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    swSrc: "src/sw.ts",
    useNativeEsbuild: true,
    // @serwist/turbopack only globs static build assets (JS/CSS/fonts) into the
    // precache by default, not prerendered page HTML. The offline fallback in
    // src/sw.ts requires its target to already be precached, so it must be
    // listed explicitly here.
    additionalPrecacheEntries: ["/offline"],
  });
