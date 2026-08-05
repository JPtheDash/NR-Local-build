import type {
  AppleNewsThemeValues,
  MetaComponentName,
} from "../../theme-types";
import type { AnfComponent } from "../anf-types";
import type {
  AppleNewsArticleInput,
  AppleNewsCover,
  AppleNewsExportOptions,
  AppleNewsExportSettings,
} from "../input-types";
import { getLayoutColumns, registerFullWidthLayout } from "../layout";
import type { AnfRegistry } from "../registry";
import { maybeBundle, registerComponentLayout } from "../registry";
import { applyAuthorFormat, applyDateFormat } from "../php-date-format";
import { escapeHtml } from "../rich-text";
import {
  buildCaptionTextStyle,
  registerAuthorTextStyle,
  registerBylineTextStyle,
  registerDateTextStyle,
  registerIntroTextStyle,
  registerSlugTextStyle,
  registerTitleTextStyle,
} from "../text-styles";

type MetaComponentContext = {
  article: AppleNewsArticleInput;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
  settings: AppleNewsExportSettings;
  options: AppleNewsExportOptions;
};

const articleDate = (article: AppleNewsArticleInput): Date | undefined => {
  const iso = article.publishedAt ?? article.createdAt;
  if (iso === undefined) {
    return undefined;
  }
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const registerHeaderPhotoLayout = (
  registry: AnfRegistry,
  theme: AppleNewsThemeValues,
  name: string,
  extra: Record<string, unknown> = {},
): string =>
  registerComponentLayout(registry, name, {
    ignoreDocumentMargin: true,
    columnStart: 0,
    columnSpan: getLayoutColumns(theme),
    ...extra,
  });

const buildCoverMediaComponent = ({
  cover,
  layoutName,
  showCaption,
  theme,
  registry,
  settings,
}: {
  cover: AppleNewsCover;
  layoutName: string;
  showCaption: boolean;
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
  settings: AppleNewsExportSettings;
}): AnfComponent => {
  if (cover.provider === "video_url") {
    return {
      role: "video",
      URL: cover.url,
      ...(cover.stillUrl === undefined
        ? {}
        : { stillURL: maybeBundle(cover.stillUrl, registry, settings) }),
      layout: layoutName,
    };
  }
  if (cover.provider === "embedwebvideo") {
    return {
      role: "embedwebvideo",
      URL: cover.url,
      aspectRatio: 1.777,
      layout: layoutName,
    };
  }
  return {
    role: "photo",
    URL: maybeBundle(cover.url, registry, settings),
    layout: layoutName,
    ...(showCaption && cover.caption !== undefined
      ? {
          caption: {
            format: "html",
            text: escapeHtml(cover.caption),
            textStyle: { fontName: theme.caption_font },
          },
        }
      : {}),
  };
};

const buildCoverComponent = (
  { article, theme, registry, settings }: MetaComponentContext,
  isFirstInOrder: boolean,
): AnfComponent | undefined => {
  const { cover } = article;
  if (cover === undefined || cover.url === "") {
    return undefined;
  }
  const showCaption =
    theme.cover_caption && cover.caption !== undefined && cover.caption !== "";
  const headerLayout = isFirstInOrder
    ? registerHeaderPhotoLayout(registry, theme, "headerPhotoLayout")
    : registerHeaderPhotoLayout(registry, theme, "headerBelowTextPhotoLayout", {
        margin: { top: 30 },
      });
  const mediaLayout = showCaption
    ? registerHeaderPhotoLayout(registry, theme, "headerPhotoLayoutWithCaption")
    : registerHeaderPhotoLayout(registry, theme, "headerPhotoLayout");
  const media = buildCoverMediaComponent({
    cover,
    layoutName: mediaLayout,
    showCaption,
    theme,
    registry,
    settings,
  });
  const captionComponent: AnfComponent[] =
    showCaption && cover.caption !== undefined
      ? [
          {
            role: "caption",
            text: escapeHtml(cover.caption),
            format: "html",
            textStyle: buildCaptionTextStyle(theme),
            layout: {
              ignoreDocumentMargin: true,
              margin: { bottom: theme.caption_margin_bottom },
            },
          },
        ]
      : [];
  return {
    role: "header",
    layout: headerLayout,
    components: [media, ...captionComponent],
    behavior: { type: "parallax", factor: 0.8 },
  };
};

const buildTitleComponent = ({
  article,
  theme,
  registry,
}: MetaComponentContext): AnfComponent | undefined => {
  if (article.title === "") {
    return undefined;
  }
  return {
    role: "title",
    text: escapeHtml(article.title),
    format: "html",
    textStyle: registerTitleTextStyle(theme, registry),
    layout: registerComponentLayout(registry, "title-layout", {
      margin: { top: 30, bottom: 0 },
    }),
  };
};

const buildBylineComponent = (
  context: MetaComponentContext,
): AnfComponent | undefined => {
  const { article, theme, registry } = context;
  const date = articleDate(article);
  const generated =
    article.authors.length === 0 && date === undefined
      ? undefined
      : applyDateFormat(
          applyAuthorFormat(
            theme.byline_format,
            article.authors.map((name) => escapeHtml(name)),
          ),
          date,
        );
  const text = article.customByline ?? generated;
  if (text === undefined || text === "") {
    return undefined;
  }
  return {
    role: "byline",
    text,
    format: "html",
    textStyle: registerBylineTextStyle(theme, registry),
    layout: registerFullWidthLayout(registry, theme, "byline-layout", {
      margin: { top: 10, bottom: 10 },
    }),
  };
};

const buildAuthorComponent = ({
  article,
  theme,
  registry,
}: MetaComponentContext): AnfComponent | undefined => {
  if (article.authors.length === 0) {
    return undefined;
  }
  return {
    role: "author",
    text: applyAuthorFormat(
      theme.author_format,
      article.authors.map((name) => escapeHtml(name)),
    ),
    format: "html",
    textStyle: registerAuthorTextStyle(theme, registry),
    layout: registerFullWidthLayout(registry, theme, "author-layout", {
      margin: { top: 10 },
    }),
  };
};

// Per the WP plugin, the date meta component uses role "byline" and no format.
const buildDateComponent = ({
  article,
  theme,
  registry,
}: MetaComponentContext): AnfComponent | undefined => {
  const date = articleDate(article);
  if (date === undefined) {
    return undefined;
  }
  return {
    role: "byline",
    text: applyDateFormat(theme.date_format, date),
    textStyle: registerDateTextStyle(theme, registry),
    layout: registerFullWidthLayout(registry, theme, "date-layout", {
      margin: { bottom: 10 },
    }),
  };
};

const buildSlugComponent = ({
  theme,
  registry,
  options,
}: MetaComponentContext): AnfComponent | undefined => {
  if (options.slugText === undefined || options.slugText === "") {
    return undefined;
  }
  return {
    role: "heading",
    text: options.slugText,
    textStyle: registerSlugTextStyle(theme, registry),
    layout: registerComponentLayout(registry, "slug-layout", {
      margin: { top: 30, bottom: 0 },
    }),
  };
};

const buildIntroComponent = ({
  article,
  theme,
  registry,
}: MetaComponentContext): AnfComponent | undefined => {
  if (article.intro === undefined || article.intro === "") {
    return undefined;
  }
  return {
    role: "intro",
    text: article.intro,
    textStyle: registerIntroTextStyle(theme, registry),
  };
};

const buildMetaComponent = (
  name: MetaComponentName,
  index: number,
  context: MetaComponentContext,
): AnfComponent | undefined => {
  switch (name) {
    case "cover": {
      return buildCoverComponent(context, index === 0);
    }
    case "title": {
      return buildTitleComponent(context);
    }
    case "byline": {
      return buildBylineComponent(context);
    }
    case "author": {
      return buildAuthorComponent(context);
    }
    case "date": {
      return buildDateComponent(context);
    }
    case "slug": {
      return buildSlugComponent(context);
    }
    case "intro": {
      return buildIntroComponent(context);
    }
  }
};

export const buildMetaComponents = (
  context: MetaComponentContext,
): AnfComponent[] =>
  context.theme.meta_component_order
    .map((name, index) => buildMetaComponent(name, index, context))
    .filter((component): component is AnfComponent => component !== undefined);
