import { ThemeProvider, useRootTheme, useTheme_v2 } from "@sanity/ui";
import type { ThemeFontSize } from "@sanity/ui/theme";
import { useMemo } from "react";
import type { ReactNode } from "react";
import { bodyFontSizeScale } from "./article-body-copy-editor-styles";

const bodyFontFamilyFallback = '"Tiempos Text", Georgia, serif';

function scaleFontSize(size: ThemeFontSize): ThemeFontSize {
  return {
    ...size,
    lineHeight: Math.round(size.lineHeight * bodyFontSizeScale),
  };
}

function resolveBodyFontFamily(): string {
  if (typeof document === "undefined") {
    return bodyFontFamilyFallback;
  }

  const fromVariable = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-tiempos-text")
    .trim();

  return fromVariable
    ? `${fromVariable}, Georgia, serif`
    : bodyFontFamilyFallback;
}

function useArticleBodyCopyEditorTheme() {
  const { theme: parentTheme } = useRootTheme();
  const { font: parentFont } = useTheme_v2();
  const fontFamily = resolveBodyFontFamily();

  return useMemo(() => {
    const parentV2 = parentTheme.v2;
    if (!parentV2) {
      return parentTheme;
    }

    const font = {
      ...parentFont,
      text: {
        ...parentFont.text,
        family: fontFamily,
        sizes: parentFont.text.sizes.map(scaleFontSize),
      },
    };

    return {
      ...parentTheme,
      v2: {
        ...parentV2,
        font,
        _resolved: true as const,
      },
    };
  }, [fontFamily, parentFont, parentTheme]);
}

type ArticleBodyCopyEditorThemeProviderProps = {
  children: ReactNode;
};

export function ArticleBodyCopyEditorThemeProvider({
  children,
}: ArticleBodyCopyEditorThemeProviderProps) {
  const theme = useArticleBodyCopyEditorTheme();

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
