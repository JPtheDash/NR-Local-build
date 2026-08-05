import localFont from "next/font/local";

export const monumentGrotesk = localFont({
  src: [
    {
      path: "../../public/fonts/ABCMonumentGrotesk-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/ABCMonumentGrotesk-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/ABCMonumentGrotesk-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/ABCMonumentGrotesk-Medium.woff",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-monument-grotesk",
});

export const tiemposHeadline = localFont({
  src: [
    {
      path: "../../public/fonts/tiempos-headline-regular.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-tiempos-headline",
});

export const tiemposText = localFont({
  src: [
    {
      path: "../../public/fonts/tiempos-text-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/tiempos-text-regular-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../public/fonts/tiempos-text-medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/tiempos-text-bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-tiempos-text",
});

/** Concatenated CSS variable class names for all app fonts. Use on root surfaces and portaled content. */
export const allFontVariables = [monumentGrotesk, tiemposHeadline, tiemposText]
  .map((font) => font.variable)
  .join(" ");
