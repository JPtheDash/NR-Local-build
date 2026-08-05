import { isHttpUrl } from "@nr/shared/validation";

import { isPlainObject } from "../plain-object";
import { resolveTheme } from "../theme";
import type { AppleNewsThemeValues } from "../theme-types";
import type {
  AnfAnchor,
  AnfComponent,
  AnfDocument,
  AnfDocumentStyle,
  AnfTextFormat,
} from "./anf-types";
import { buildBodyComponent, isAutoDropcapEligible } from "./components/body";
import {
  buildEmbedBlockComponent,
  buildPdfEmbedComponent,
  buildSocialEmbedComponent,
  buildVideoEmbedComponent,
} from "./components/embeds";
import { buildHeadingComponent } from "./components/heading";
import { buildImageComponent } from "./components/image";
import { buildMetaComponents } from "./components/meta-components";
import {
  buildBlockquoteComponent,
  buildPullquoteComponent,
  PULLQUOTE_ANCHOR_IDENTIFIER,
} from "./components/quote";
import type {
  AppleNewsArticleInput,
  AppleNewsBodyBlock,
  AppleNewsExportOptions,
  AppleNewsExportSettings,
  PortableTextTextBlock,
} from "./input-types";
import {
  getLayoutColumns,
  registerBodyLayoutLast,
  registerFullWidthLayout,
} from "./layout";
import { buildArticleMetadata } from "./metadata";
import type { AnfBundleEntry, AnfRegistry } from "./registry";
import { createAnfRegistry, getBundleEntries } from "./registry";
import {
  blockToInlineHtml,
  blockToInlineMarkdown,
  blockToPlainText,
  renderListRun,
  renderTextBlock,
} from "./rich-text";
import type { HeadingLevel } from "./text-styles";
import { registerTagTextStyles, withDarkConditional } from "./text-styles";

type PendingComponent = {
  component: AnfComponent;
  isBody: boolean;
  isListRun?: boolean;
  anchorAlignment?: "left" | "right";
};

type ConvertContext = {
  theme: AppleNewsThemeValues;
  registry: AnfRegistry;
  settings: AppleNewsExportSettings;
  options: AppleNewsExportOptions;
  format: AnfTextFormat;
};

const isTextBlock = (
  block: AppleNewsBodyBlock,
): block is PortableTextTextBlock => block._type === "block";

const HEADING_LEVELS = new Map<string, HeadingLevel>([
  ["h1", 1],
  ["h2", 2],
  ["h3", 3],
  ["h4", 4],
  ["h5", 5],
  ["h6", 6],
]);

const collectListRun = (
  blocks: AppleNewsBodyBlock[],
  start: number,
  kind: "bullet" | "number",
): PortableTextTextBlock[] => {
  const run: PortableTextTextBlock[] = [];
  for (let index = start; index < blocks.length; index += 1) {
    const block = blocks.at(index);
    if (
      block === undefined ||
      !isTextBlock(block) ||
      block.listItem === undefined
    ) {
      break;
    }
    if ((block.level ?? 1) === 1 && block.listItem !== kind) {
      break;
    }
    run.push(block);
  }
  return run;
};

const headingText = (
  block: PortableTextTextBlock,
  level: HeadingLevel,
  format: AnfTextFormat,
): string =>
  format === "html"
    ? blockToInlineHtml(block)
    : `${"#".repeat(level)} ${blockToInlineMarkdown(block)}`;

type BodyState = {
  hasBodyParagraph: boolean;
  dropcapUsed: boolean;
};

const convertTextBlock = (
  block: PortableTextTextBlock,
  context: ConvertContext,
  state: BodyState,
): PendingComponent | undefined => {
  const { theme, registry, format } = context;
  const level = HEADING_LEVELS.get(block.style ?? "normal");
  if (level !== undefined) {
    return {
      component: buildHeadingComponent({
        level,
        text: headingText(block, level, format),
        format,
        theme,
        registry,
      }),
      isBody: false,
    };
  }
  if (block.style === "blockquote") {
    return {
      component: buildBlockquoteComponent({
        text: renderTextBlock(block, format),
        format,
        theme,
        registry,
      }),
      isBody: false,
    };
  }
  const plainText = blockToPlainText(block);
  if (plainText.trim() === "") {
    return undefined;
  }
  // Explicit editor "dropcap" style bypasses the theme's length minimum.
  const dropcap =
    !state.dropcapUsed &&
    (block.style === "dropcap" ||
      (!state.hasBodyParagraph && isAutoDropcapEligible(theme, plainText)));
  state.hasBodyParagraph = true;
  state.dropcapUsed = state.dropcapUsed || dropcap;
  return {
    component: buildBodyComponent({
      text: renderTextBlock(block, format),
      format,
      dropcap,
      theme,
      registry,
    }),
    isBody: true,
  };
};

const convertObjectBlock = (
  block: Exclude<AppleNewsBodyBlock, PortableTextTextBlock>,
  context: ConvertContext,
): PendingComponent | undefined => {
  const { theme, registry, settings, options } = context;
  switch (block._type) {
    case "videoEmbed": {
      // Bare Connatix media ids (not URLs) have no Apple News rendering —
      // drop them rather than emit a junk video component.
      if (!isHttpUrl(block.url)) {
        return undefined;
      }
      return {
        component: buildVideoEmbedComponent({ url: block.url, registry }),
        isBody: false,
      };
    }
    case "socialEmbed": {
      if (block.url === "") {
        return undefined;
      }
      return {
        component: buildSocialEmbedComponent({ url: block.url, registry }),
        isBody: false,
      };
    }
    case "pdfEmbed": {
      const component = buildPdfEmbedComponent({ block, registry });
      return component === undefined ? undefined : { component, isBody: false };
    }
    case "embedBlock": {
      const component = buildEmbedBlockComponent({
        embed: block.embed,
        title: block.title,
        registry,
      });
      return component === undefined ? undefined : { component, isBody: false };
    }
    case "image": {
      if (block.url === undefined || block.url === "") {
        return undefined;
      }
      return {
        component: buildImageComponent({
          url: block.url,
          caption: block.caption,
          alt: block.alt,
          alignment: block.alignment,
          theme,
          registry,
          settings,
          options,
        }),
        isBody: false,
        ...(block.alignment === undefined
          ? {}
          : { anchorAlignment: block.alignment }),
      };
    }
  }
};

const convertBodyBlocks = (
  blocks: AppleNewsBodyBlock[],
  context: ConvertContext,
): PendingComponent[] => {
  const pending: PendingComponent[] = [];
  const state: BodyState = { hasBodyParagraph: false, dropcapUsed: false };
  let index = 0;
  while (index < blocks.length) {
    const block = blocks.at(index);
    if (block === undefined) {
      break;
    }
    if (isTextBlock(block) && block.listItem !== undefined) {
      const run = collectListRun(blocks, index, block.listItem);
      pending.push({
        component: buildBodyComponent({
          text: renderListRun(run, context.format),
          format: context.format,
          theme: context.theme,
          registry: context.registry,
        }),
        isBody: true,
        isListRun: true,
      });
      index += run.length;
      continue;
    }
    const converted = isTextBlock(block)
      ? convertTextBlock(block, context, state)
      : convertObjectBlock(block, context);
    if (converted !== undefined) {
      pending.push(converted);
    }
    index += 1;
  }
  return pending;
};

const anchorAlignedComponents = (pending: PendingComponent[]): void => {
  let counter = 0;
  for (const [index, item] of pending.entries()) {
    if (item.anchorAlignment === undefined) {
      continue;
    }
    const target =
      pending.slice(index + 1).find((entry) => entry.isBody) ??
      pending
        .slice(0, index)
        .reverse()
        .find((entry) => entry.isBody);
    if (target === undefined) {
      continue;
    }
    if (typeof target.component.identifier !== "string") {
      counter += 1;
      target.component.identifier = `component-${counter}`;
    }
    item.component.anchor = {
      targetComponentIdentifier: target.component.identifier,
      targetAnchorPosition: "center",
      rangeStart: 0,
      rangeLength: 1,
    };
  }
};

const insertPullquote = (
  pending: PendingComponent[],
  context: ConvertContext,
): void => {
  const text = context.options.pullquoteText;
  if (text === undefined || text === "") {
    return;
  }
  const bodyIndexes = pending.flatMap((entry, index) =>
    entry.isBody ? [index] : [],
  );
  const firstIndex = bodyIndexes.at(0);
  if (firstIndex === undefined) {
    return;
  }
  const position = context.options.pullquotePosition ?? "middle";
  const targetIndex =
    position === "top"
      ? firstIndex
      : position === "bottom"
        ? (bodyIndexes.at(-1) ?? firstIndex)
        : (bodyIndexes.at(Math.floor(bodyIndexes.length / 2)) ?? firstIndex);
  const target = pending.at(targetIndex);
  if (target === undefined) {
    return;
  }
  const existingIdentifier =
    typeof target.component.identifier === "string"
      ? target.component.identifier
      : undefined;
  const identifier = existingIdentifier ?? PULLQUOTE_ANCHOR_IDENTIFIER;
  target.component.identifier = identifier;
  const pullquote = buildPullquoteComponent({
    text,
    theme: context.theme,
    registry: context.registry,
  });
  const component =
    identifier === PULLQUOTE_ANCHOR_IDENTIFIER
      ? pullquote
      : {
          ...pullquote,
          anchor: {
            ...(pullquote.anchor as AnfAnchor),
            targetComponentIdentifier: identifier,
          },
        };
  pending.splice(targetIndex, 0, { component, isBody: false });
};

const jsonTemplate = (
  theme: AppleNewsThemeValues,
  key: "in_article" | "end_of_article",
): Record<string, unknown> | undefined => {
  const entry = theme.json_templates[key];
  return isPlainObject(entry) ? entry : undefined;
};

const templateComponent = (
  template: Record<string, unknown>,
  context: ConvertContext,
): AnfComponent => ({
  role: "container",
  ...template,
  layout: registerFullWidthLayout(
    context.registry,
    context.theme,
    "full-width-layout",
  ),
});

const insertJsonTemplates = (
  pending: PendingComponent[],
  context: ConvertContext,
): void => {
  const inArticle = jsonTemplate(context.theme, "in_article");
  if (inArticle !== undefined) {
    const insertAt = Math.min(
      Math.max(context.settings.inArticlePosition, 0),
      pending.length,
    );
    pending.splice(insertAt, 0, {
      component: templateComponent(inArticle, context),
      isBody: false,
    });
  }
  const endOfArticle = jsonTemplate(context.theme, "end_of_article");
  if (endOfArticle !== undefined) {
    pending.push({
      component: templateComponent(endOfArticle, context),
      isBody: false,
    });
  }
};

const isMergeableBody = (component: AnfComponent): boolean =>
  component.role === "body" &&
  component.textStyle === "default-body" &&
  component.layout === "body-layout" &&
  typeof component.text === "string";

const mergeAdjacentBodies = (
  components: AnfComponent[],
  listRuns: WeakSet<AnfComponent>,
): AnfComponent[] => {
  const merged: AnfComponent[] = [];
  for (const component of components) {
    const previous = merged.at(-1);
    const canMerge =
      previous !== undefined &&
      isMergeableBody(previous) &&
      isMergeableBody(component) &&
      previous.format === component.format &&
      component.identifier === undefined &&
      component.anchor === undefined &&
      !listRuns.has(previous) &&
      !listRuns.has(component);
    if (canMerge) {
      const joiner = component.format === "markdown" ? "\n\n" : "";
      merged[merged.length - 1] = {
        ...previous,
        text: `${String(previous.text)}${joiner}${String(component.text)}`,
      };
    } else {
      merged.push(component);
    }
  }
  return merged;
};

const dedupeIdentifiers = (components: AnfComponent[]): AnfComponent[] => {
  const seen = new Set<string>();
  return components.map((component) => {
    if (typeof component.identifier !== "string") {
      return component;
    }
    if (!seen.has(component.identifier)) {
      seen.add(component.identifier);
      return component;
    }
    let counter = 2;
    while (seen.has(`${component.identifier}-${counter}`)) {
      counter += 1;
    }
    const identifier = `${component.identifier}-${counter}`;
    seen.add(identifier);
    return { ...component, identifier };
  });
};

const componentReferencesUrl = (
  component: AnfComponent,
  urls: Set<string>,
): boolean => {
  if (typeof component.URL === "string" && urls.has(component.URL)) {
    return true;
  }
  return (
    Array.isArray(component.components) &&
    component.components.some(
      (child) =>
        isPlainObject(child) &&
        typeof child.URL === "string" &&
        urls.has(child.URL),
    )
  );
};

const dedupeCoverMedia = (
  components: AnfComponent[],
  article: AppleNewsArticleInput,
  settings: AppleNewsExportSettings,
  registry: AnfRegistry,
): AnfComponent[] => {
  const coverUrl = article.cover?.url;
  if (!settings.deduplicateCoverMedia || coverUrl === undefined) {
    return components;
  }
  const bundleAliases = getBundleEntries(registry)
    .filter((entry) => entry.sourceUrl === coverUrl)
    .map((entry) => `bundle://${entry.filename}`);
  const urls = new Set([coverUrl, ...bundleAliases]);
  return components.filter(
    (component) =>
      component.role === "header" || !componentReferencesUrl(component, urls),
  );
};

const applyLastBodyLayout = (
  components: AnfComponent[],
  theme: AppleNewsThemeValues,
  registry: AnfRegistry,
): AnfComponent[] => {
  const lastIndex = components.findLastIndex(
    (component) =>
      component.role === "body" && component.layout === "body-layout",
  );
  if (lastIndex === -1) {
    return components;
  }
  const layoutName = registerBodyLayoutLast(registry, theme);
  return components.map((component, index) =>
    index === lastIndex ? { ...component, layout: layoutName } : component,
  );
};

const buildDocumentStyle = (theme: AppleNewsThemeValues): AnfDocumentStyle =>
  withDarkConditional(
    { backgroundColor: theme.body_background_color },
    theme.body_background_color_dark === ""
      ? {}
      : { backgroundColor: theme.body_background_color_dark },
  ) as AnfDocumentStyle;

const dictionary = (
  map: Map<string, unknown>,
): Record<string, unknown> | undefined =>
  map.size === 0 ? undefined : Object.fromEntries(map);

export const convertToAppleNewsFormat = ({
  article,
  theme: themeValues,
  settings,
  options = {},
}: {
  article: AppleNewsArticleInput;
  theme: Partial<AppleNewsThemeValues> | undefined;
  settings: AppleNewsExportSettings;
  options?: AppleNewsExportOptions;
}): { document: AnfDocument; bundles: AnfBundleEntry[] } => {
  const theme = resolveTheme(themeValues);
  const registry = createAnfRegistry();
  const context: ConvertContext = {
    theme,
    registry,
    settings,
    options,
    format: settings.htmlSupport ? "html" : "markdown",
  };
  if (settings.htmlSupport) {
    registerTagTextStyles(theme, registry);
  }
  const pending = convertBodyBlocks(article.body, context);
  anchorAlignedComponents(pending);
  insertPullquote(pending, context);
  insertJsonTemplates(pending, context);
  const metaComponents = buildMetaComponents({
    article,
    theme,
    registry,
    settings,
    options,
  });
  const listRuns = new WeakSet(
    pending
      .filter((entry) => entry.isListRun === true)
      .map((entry) => entry.component),
  );
  let components = [
    ...metaComponents,
    ...pending.map((entry) => entry.component),
  ];
  components = mergeAdjacentBodies(components, listRuns);
  components = dedupeIdentifiers(components);
  components = dedupeCoverMedia(components, article, settings, registry);
  components = applyLastBodyLayout(components, theme, registry);
  const metadata = buildArticleMetadata({
    article,
    settings,
    options,
    registry,
  });
  const componentTextStyles = dictionary(registry.componentTextStyles);
  const textStyles = dictionary(registry.textStyles);
  const componentLayouts = dictionary(registry.componentLayouts);
  const language = article.language ?? "en";
  const document: AnfDocument = {
    version: "1.11",
    identifier: article.identifier,
    language: language === "" ? "en" : language,
    title: article.title,
    documentStyle: buildDocumentStyle(theme),
    layout: {
      columns: getLayoutColumns(theme),
      width: theme.layout_width,
      margin: theme.layout_margin,
      gutter: theme.layout_gutter,
    },
    components,
    ...(componentTextStyles === undefined ? {} : { componentTextStyles }),
    ...(textStyles === undefined ? {} : { textStyles }),
    ...(componentLayouts === undefined ? {} : { componentLayouts }),
    metadata,
  };
  return { document, bundles: getBundleEntries(registry) };
};
