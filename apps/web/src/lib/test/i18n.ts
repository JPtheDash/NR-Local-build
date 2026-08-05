import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import resources from "@/lib/i18n/locales/en";

const testI18n = i18n.createInstance();

void testI18n.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  resources: {
    en: resources,
  },
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export default testI18n;
