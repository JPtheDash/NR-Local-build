import type locales from "@/lib/i18n/locales/en/index";

import type { Namespace } from "@/lib/i18n/namespaces";

export type TranslationKey<N extends Namespace> = keyof (typeof locales)[N];
