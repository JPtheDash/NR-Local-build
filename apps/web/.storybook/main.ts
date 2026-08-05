import path from "node:path";
import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/nextjs-vite";
import { mergeConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp",
    "storybook-addon-grid",
  ],
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public", "../public-storybook", "../src/lib/i18n"],
  features: {
    sidebarOnboardingChecklist: false,
    experimentalRSC: true,
  },
  viteFinal(storybookConfig) {
    return mergeConfig(storybookConfig, {
      resolve: {
        alias: {
          "@recurly/react-recurly": path.resolve(
            __dirname,
            "./mocks/recurly.tsx",
          ),
          "@freestar/pubfig-adslot-react-component": path.resolve(
            __dirname,
            "../src/lib/test/freestar-adslot-shim.tsx",
          ),
        },
      },
    });
  },
};
export default config;
