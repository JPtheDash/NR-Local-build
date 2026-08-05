export type AnfComponent = {
  role: string;
  [key: string]: unknown;
};

export type AnfAnchor = {
  targetComponentIdentifier: string;
  targetAnchorPosition: string;
  originAnchorPosition?: string;
  rangeStart: number;
  rangeLength: number;
};

export type AnfDarkConditions = {
  minSpecVersion: "1.14";
  preferredColorScheme: "dark";
};

export type AnfDocumentLayout = {
  columns: number;
  width: number;
  margin: number;
  gutter: number;
};

export type AnfDocumentStyle = {
  backgroundColor: string;
  conditional?: Record<string, unknown>[];
};

export type AnfMetadata = Record<string, unknown>;

export type AnfStyleDictionary = Record<string, unknown>;

export type AnfDocument = {
  version: "1.11";
  identifier: string;
  language: string;
  title: string;
  documentStyle: AnfDocumentStyle;
  layout: AnfDocumentLayout;
  components: AnfComponent[];
  componentTextStyles?: AnfStyleDictionary;
  textStyles?: AnfStyleDictionary;
  componentLayouts?: AnfStyleDictionary;
  metadata: AnfMetadata;
};

export type AnfTextFormat = "html" | "markdown";
