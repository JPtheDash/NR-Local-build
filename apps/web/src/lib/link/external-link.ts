export function isExternalUrl(url: string | null | undefined): boolean {
  if (url == null) {
    return false;
  }

  const trimmed = url.trim();
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("//")
  );
}

const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

export function getExternalLinkProps(
  href: string | null | undefined,
  openInNewTab?: boolean,
): Readonly<{
  target?: "_blank";
  rel?: "noopener noreferrer";
}> {
  if (openInNewTab === true) {
    return EXTERNAL_LINK_PROPS;
  }

  if (openInNewTab === false) {
    return {};
  }

  if (!isExternalUrl(href)) {
    return {};
  }

  return EXTERNAL_LINK_PROPS;
}
