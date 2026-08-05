import type { PreviewConfig } from "sanity";

export function contentPackagePreviewConfig(
  packageType: string,
  options?: Readonly<{ media?: string }>,
): PreviewConfig {
  const mediaField = options?.media;

  return {
    select: {
      internalLabel: "internalLabel",
      ...(mediaField ? { media: mediaField } : {}),
    },
    prepare({ internalLabel, media }) {
      return {
        title: internalLabel
          ? `${internalLabel} (${packageType})`
          : packageType,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        ...(mediaField ? { media } : {}),
      };
    },
  };
}
