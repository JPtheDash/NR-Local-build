import type { AppleNewsExportSettings } from "./input-types";

export type AnfBundleEntry = {
  filename: string;
  sourceUrl: string;
};

export type AnfRegistry = {
  componentTextStyles: Map<string, unknown>;
  textStyles: Map<string, unknown>;
  componentLayouts: Map<string, unknown>;
  bundles: Map<string, string>;
};

export const createAnfRegistry = (): AnfRegistry => ({
  componentTextStyles: new Map(),
  textStyles: new Map(),
  componentLayouts: new Map(),
  bundles: new Map(),
});

const registerOnce = (
  dictionary: Map<string, unknown>,
  name: string,
  value: unknown,
): string => {
  if (!dictionary.has(name)) {
    dictionary.set(name, value);
  }
  return name;
};

export const registerComponentTextStyle = (
  registry: AnfRegistry,
  name: string,
  style: unknown,
): string => registerOnce(registry.componentTextStyles, name, style);

export const registerTextStyle = (
  registry: AnfRegistry,
  name: string,
  style: unknown,
): string => registerOnce(registry.textStyles, name, style);

export const registerComponentLayout = (
  registry: AnfRegistry,
  name: string,
  layout: unknown,
): string => registerOnce(registry.componentLayouts, name, layout);

const sanitizeBundleFilename = (url: string): string => {
  const withoutQuery = url.split(/[#?]/, 1)[0] ?? url;
  const segment = withoutQuery.split("/").findLast(Boolean) ?? "";
  const cleaned = segment.replaceAll(/[^\w.-]/g, "-");
  return cleaned === "" ? "file" : cleaned;
};

const uniqueBundleFilename = (registry: AnfRegistry, base: string): string => {
  if (!registry.bundles.has(base)) {
    return base;
  }
  const dotIndex = base.lastIndexOf(".");
  const stem = dotIndex > 0 ? base.slice(0, dotIndex) : base;
  const extension = dotIndex > 0 ? base.slice(dotIndex) : "";
  let counter = 1;
  while (registry.bundles.has(`${stem}-${counter}${extension}`)) {
    counter += 1;
  }
  return `${stem}-${counter}${extension}`;
};

export const maybeBundle = (
  url: string,
  registry: AnfRegistry,
  settings: AppleNewsExportSettings,
): string => {
  if (settings.useRemoteImages) {
    return url;
  }
  const existing = [...registry.bundles].find(
    ([, sourceUrl]) => sourceUrl === url,
  );
  if (existing !== undefined) {
    return `bundle://${existing[0]}`;
  }
  const filename = uniqueBundleFilename(registry, sanitizeBundleFilename(url));
  registry.bundles.set(filename, url);
  return `bundle://${filename}`;
};

export const getBundleEntries = (registry: AnfRegistry): AnfBundleEntry[] =>
  [...registry.bundles].map(([filename, sourceUrl]) => ({
    filename,
    sourceUrl,
  }));
