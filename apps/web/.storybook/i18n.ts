import i18n from "i18next";
import Backend from "i18next-http-backend";

import { initReactI18next } from "react-i18next";

await i18n.use(initReactI18next).use(Backend).init({
  fallbackLng: "en",
});

// eslint-disable-next-line unicorn/prefer-export-from
export default i18n;
