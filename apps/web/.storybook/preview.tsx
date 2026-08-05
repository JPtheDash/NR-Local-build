import type { Preview } from "@storybook/nextjs-vite";

import { cn } from "@/lib/cn";

import { allFontVariables } from "../src/app/fonts";

import "../src/app/globals.css";

import { I18nextProvider } from "react-i18next";
import { initServerI18next } from "next-i18next/server";
import { followStateSchema } from "@/lib/follows/follow-state-schema";
import type { FollowState } from "@/lib/follows/types";
import { StorybookClerkProvider } from "./StorybookClerkProvider";
import { StorybookFollowsProvider } from "./StorybookFollowsProvider";

import i18n from "./i18n";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);
import { AutodocsWithoutPreviewPage } from "./autodocs-without-preview";

// Storybook parameters are untyped; validate at the boundary.
const parseFollowStateParameter = (value: unknown): FollowState | undefined =>
  value == null ? undefined : followStateSchema.parse(value);

const preview: Preview = {
  tags: ["autodocs"],
  decorators: [
    (Story, { parameters }) => {
      return (
        <div
          className={cn(
            "bg-bg-base-primary text-text-base-primary nationalreview themelight",
            "in-[#storybook-docs]:flex in-[#storybook-docs]:items-center in-[#storybook-docs]:justify-center in-[#storybook-docs]:p-8",
            "in-[#storybook-root]:min-h-screen",
            allFontVariables,
          )}
        >
          <I18nextProvider i18n={i18n}>
            <StorybookClerkProvider>
              <StorybookFollowsProvider
                followState={parseFollowStateParameter(parameters.followState)}
              >
                <Story />
              </StorybookFollowsProvider>
            </StorybookClerkProvider>
          </I18nextProvider>
        </div>
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },

    nextjs: {
      // Required for `usePathname` / `useRouter` from `next/navigation` in client components.
      appDirectory: true,
      navigation: {
        pathname: "/",
      },
    },

    viewport: {
      options: {
        mobile: {
          name: "Mobile (iPhone 17e)",
          styles: {
            width: "390px",
            height: "844px",
          },
        },
        tablet: {
          name: "Tablet (iPad Air)",
          styles: {
            width: "820px",
            height: "1180px",
          },
        },
        smallDesktop: {
          name: "Small Desktop",
          styles: {
            width: "1024px",
            height: "768px",
          },
        },
        desktop: {
          name: "Desktop",
          styles: {
            width: "1440px",
            height: "900px",
          },
        },
        largeDesktop: {
          name: "Large Desktop",
          styles: {
            width: "1920px",
            height: "1080px",
          },
        },
      },
    },

    layout: "fullscreen",

    grid: {
      columns: "var(--grid-columns)",
      gutter: "var(--grid-margin)",
      gap: "var(--grid-gutter)",
      maxWidth: "var(--container-max-width)",
    },

    options: {
      storySort: {
        order: [
          "Base Components",
          "Custom Components",
          "Cards",
          "Blocks",
          "Pages",
        ],
      },
    },

    docs: {
      page: AutodocsWithoutPreviewPage,
    },
  },

  initialGlobals: {
    viewport: {
      value: "desktop",
      isRotated: false,
    },
  },
};

export default preview;
