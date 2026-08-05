/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
/* eslint-disable @typescript-eslint/consistent-type-imports */
/* eslint-disable @typescript-eslint/consistent-type-assertions */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeAll, vi } from "vitest";

// Radix UI components (e.g. ScrollArea) use ResizeObserver — polyfill for jsdom.
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Radix Select uses pointer capture and scrolls the highlighted option into
// view — none of which jsdom implements. (Unit tests run without a DOM; the
// widened alias keeps TS from narrowing the lib.dom-typed prototype to never.)
type OptionalPointerShims = {
  scrollIntoView?: (options?: boolean | ScrollIntoViewOptions) => void;
  hasPointerCapture?: (pointerId: number) => boolean;
  releasePointerCapture?: (pointerId: number) => void;
};

if (typeof Element !== "undefined") {
  const elementPrototype: OptionalPointerShims = Element.prototype;
  elementPrototype.scrollIntoView ??= () => {};
  elementPrototype.hasPointerCapture ??= () => false;
  elementPrototype.releasePointerCapture ??= () => {};
}
import { initServerI18next } from "next-i18next/server";
import i18nConfig from "@/lib/i18n/config";

beforeAll(() => {
  initServerI18next(i18nConfig);
});

afterEach(() => {
  cleanup();
});

vi.mock("next-i18next/server", async (importOriginal) => {
  const original =
    (await importOriginal()) as typeof import("next-i18next/server");

  return {
    ...original,
    getT: vi.fn(
      async (
        ns?: string | string[],
        options?: { keyPrefix?: string; lng?: string },
      ) => {
        const getTResult = await original.getT(ns, {
          ...options,
          lng: options?.lng || "en",
        });

        return getTResult;
      },
    ),
  };
});

vi.mock("next/cache", () => {
  return {
    cacheLife: vi.fn(),
    cacheTag: vi.fn(),
    revalidateTag: vi.fn(),
  };
});
