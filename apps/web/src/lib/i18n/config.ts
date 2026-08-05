import type { I18nConfig } from "next-i18next/proxy";
import { namespaces } from "./namespaces";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en"],
  fallbackLng: "en",
  ns: [...namespaces],
  reloadOnPrerender: process.env.NODE_ENV === "development",
  resourceLoader: (language: string, namespace: string) =>
    import(`./locales/${language}/${namespace}.json`),
};

export default i18nConfig;
