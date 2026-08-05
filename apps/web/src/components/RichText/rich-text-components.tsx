import type {
  PortableTextBlockComponent,
  PortableTextComponents,
} from "@portabletext/react";

import { getHeadingAnchorId } from "@/lib/articles/heading-anchor-id";

import { RichTextLink } from "./RichTextLink";

export const richTextBlockComponents: Record<
  string,
  PortableTextBlockComponent
> = {
  normal: ({ children }) => <p className="body-md-regular">{children}</p>,
  dropcap: ({ children }) => (
    <p className="body-md-regular body-dropcap">{children}</p>
  ),
  footnote: ({ children }) => (
    <p className="body-xs-regular border-border-separator-default text-text-base-secondary border-t pt-10">
      {children}
    </p>
  ),
  h1: ({ children }) => <h2 className="heading-lg-regular">{children}</h2>,
  h2: ({ children, value }) => (
    <h3 id={getHeadingAnchorId(value._key)} className="heading-md-regular">
      {children}
    </h3>
  ),
  h3: ({ children, value }) => (
    <h4 id={getHeadingAnchorId(value._key)} className="heading-sm-regular">
      {children}
    </h4>
  ),
  h4: ({ children }) => <h5 className="heading-xs-regular">{children}</h5>,
  blockquote: ({ children }) => (
    <blockquote className="quote-md-regular text-text-base-information">
      {children}
    </blockquote>
  ),
};

export const richTextComponents: PortableTextComponents = {
  block: richTextBlockComponents,
  list: {
    bullet: ({ children }) => (
      <ul className="body-md-regular list-disc space-y-3 pl-6">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="body-md-regular list-decimal space-y-3 pl-6">
        {children}
      </ol>
    ),
  },
  marks: {
    link: RichTextLink,
    underline: ({ children }) => <u>{children}</u>,
    "strike-through": ({ children }) => <s>{children}</s>,
    smallcaps: ({ children }) => (
      <span className="label-lg-all-caps-regular">{children}</span>
    ),
  },
};
