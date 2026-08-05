import { Flex, Text } from "@sanity/ui";
import type { PreviewProps } from "sanity";

type VideoEmbedPreviewProps = PreviewProps & Readonly<{ filename?: string }>;

export function VideoEmbedPreview({
  title: url,
  filename,
}: VideoEmbedPreviewProps) {
  const label =
    (typeof url === "string" && url) ||
    (typeof filename === "string" && filename) ||
    "No video added yet";

  return (
    <Flex padding={3} align="center" justify="center">
      <Text size={1} muted>
        {label}
      </Text>
    </Flex>
  );
}
