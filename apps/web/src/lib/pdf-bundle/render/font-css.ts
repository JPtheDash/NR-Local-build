import { readFile } from "node:fs/promises";
import path from "node:path";

export const TIEMPOS_HEADLINE = "Tiempos Headline";
export const TIEMPOS_TEXT = "Tiempos Text";
export const MONUMENT_GROTESK = "Monument Grotesk";

// The font license only covers @font-face webfont use of the woff2 files, so
// they are inlined byte-for-byte as data URIs — never converted to another
// format. outputFileTracingIncludes in next.config.ts keeps them on the pdf
// route's serverless filesystem.
const FONT_FACES = [
  {
    file: "tiempos-headline-regular.woff2",
    family: TIEMPOS_HEADLINE,
    weight: 400,
    style: "normal",
  },
  {
    file: "tiempos-text-regular.woff2",
    family: TIEMPOS_TEXT,
    weight: 400,
    style: "normal",
  },
  {
    file: "tiempos-text-regular-italic.woff2",
    family: TIEMPOS_TEXT,
    weight: 400,
    style: "italic",
  },
  {
    file: "tiempos-text-medium.woff2",
    family: TIEMPOS_TEXT,
    weight: 500,
    style: "normal",
  },
  {
    file: "tiempos-text-bold.woff2",
    family: TIEMPOS_TEXT,
    weight: 700,
    style: "normal",
  },
  {
    file: "ABCMonumentGrotesk-Regular.woff2",
    family: MONUMENT_GROTESK,
    weight: 400,
    style: "normal",
  },
  {
    file: "ABCMonumentGrotesk-Medium.woff2",
    family: MONUMENT_GROTESK,
    weight: 500,
    style: "normal",
  },
] as const;

async function buildFontFaceCss(): Promise<string> {
  const faces = await Promise.all(
    FONT_FACES.map(async (face) => {
      // eslint-disable-next-line security/detect-non-literal-fs-filename -- paths come from the FONT_FACES module constant, never external input
      const bytes = await readFile(
        path.join(process.cwd(), "public", "fonts", face.file),
      );
      return `@font-face {
  font-family: "${face.family}";
  font-weight: ${face.weight};
  font-style: ${face.style};
  src: url(data:font/woff2;base64,${bytes.toString("base64")}) format("woff2");
}`;
    }),
  );
  return faces.join("\n");
}

let cssPromise: Promise<string> | undefined;

/** Cached @font-face rules embedding the app's webfonts into printed HTML. */
export function getFontFaceCss(): Promise<string> {
  cssPromise ??= buildFontFaceCss();
  return cssPromise;
}
