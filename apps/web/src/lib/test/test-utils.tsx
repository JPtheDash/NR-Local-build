import type { ReactNode } from "react";
import { render as baseRender } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";

import testI18n from "@/lib/test/i18n";

type RenderUIParam = Parameters<typeof baseRender>[0];
type RenderOptionsParam = Parameters<typeof baseRender>[1];

function Providers({ children }: Readonly<{ children: ReactNode }>) {
  return <I18nextProvider i18n={testI18n}>{children}</I18nextProvider>;
}

function customRender(
  ui: RenderUIParam,
  options?: Omit<RenderOptionsParam, "wrapper">,
) {
  return baseRender(ui, { wrapper: Providers, ...options });
}

// eslint-disable-next-line import-x/export
export * from "@testing-library/react";

// eslint-disable-next-line import-x/export
export { customRender as render };
