import "@testing-library/jest-dom/vitest";

import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";

import "./env-defaults";
import "./setup-tests";
import { resetClerkMockState } from "./clerk-mock";
import { stubMatchMedia } from "./match-media-mock";
import { resetNavigationMockState } from "./navigation-mock";
import { server } from "./msw/server";
import type * as NextNavigation from "next/navigation";

vi.mock("next/font/local", () => ({
  default: (options: { variable?: string } = {}) => ({
    variable: options.variable ?? "",
    className: "",
  }),
}));

vi.mock("@clerk/nextjs", async () => {
  const { buildClerkMock } = await import("./clerk-mock");
  return buildClerkMock();
});

vi.mock("next/navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof NextNavigation>();
  const { buildNavigationMock } = await import("./navigation-mock");
  return {
    ...actual,
    ...buildNavigationMock(),
  };
});

vi.mock("embla-carousel-react", async () => {
  const { buildEmblaCarouselMock } = await import("./embla-carousel-mock");
  return buildEmblaCarouselMock();
});

vi.mock("@/hooks/use-css-variable-value", async () => {
  const { buildCssVariableValueMock } =
    await import("./css-variable-value-mock");
  return buildCssVariableValueMock();
});

vi.mock("next-sanity/image", async (importOriginal) => {
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports
  const actual = await importOriginal<typeof import("next-sanity/image")>();
  const { SanityImageMock, sanityImageLoader } =
    await import("./next-image-mock");
  return {
    ...actual,
    Image: SanityImageMock,
    imageLoader: sanityImageLoader,
  };
});

vi.mock("next/image", async (importOriginal) => {
  // eslint-disable-next-line @typescript-eslint/consistent-type-imports
  const actual = await importOriginal<typeof import("next/image")>();
  const { NextImageMock } = await import("./next-image-mock");
  return {
    ...actual,
    default: NextImageMock,
  };
});

vi.mock("@/components/ArticleBody/OembedEmbed", () => ({
  OembedEmbed: ({
    url,
    className,
    fallbackLabel,
  }: Readonly<{ url: string; className?: string; fallbackLabel: string }>) => (
    <div
      data-testid="oembed-embed"
      data-url={url}
      data-classname={className}
      data-fallback={fallbackLabel}
    />
  ),
}));

beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  vi.resetAllMocks();
  resetClerkMockState();
  resetNavigationMockState();
  stubMatchMedia(1024);
});
