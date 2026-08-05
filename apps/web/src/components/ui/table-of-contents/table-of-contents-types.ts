export type TableOfContentsLink =
  | Readonly<{
      type: "leaf";
      label: string;
      href: string;
    }>
  | Readonly<{
      type: "section";
      label: string;
      href: string;
      items: readonly TableOfContentsLink[];
    }>;
